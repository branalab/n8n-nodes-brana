import type {
	IDataObject,
	IExecuteFunctions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	INodeType,
	INodeTypeBaseDescription,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { actionProperties, actions, studioApi } from './actions';

// The reason Studio gives for a non-2xx answer: `message` (with `code`) for a failed query, for
// example INVALID_EXPRESSION or FILE_NOT_FOUND, and `error` for anything else.
function failureReason(statusCode: number, body: IDataObject): string {
	const reason = [body.message, body.error].find(
		(value): value is string => typeof value === 'string' && value !== '',
	);
	return reason ?? `Brana returned HTTP ${statusCode}`;
}

// Sends one item's operation to Studio. Status errors are read by the caller rather than by n8n,
// which would replace Studio's reason with a generic message for the status code: a failed query
// answers 404, 413 or 422 with { code, message }, and other failures answer { error }.
async function requestItem(
	context: IExecuteFunctions,
	itemIndex: number,
): Promise<IN8nHttpFullResponse> {
	const operation = context.getNodeParameter('operation', itemIndex) as string;
	if (!Object.prototype.hasOwnProperty.call(actions, operation)) {
		throw new NodeOperationError(
			context.getNode(),
			'This Brana operation is unavailable over Studio REST',
			{ itemIndex },
		);
	}
	const { fields, method, path } = actions[operation];
	const options = context.getNodeParameter('options', itemIndex, {}) as IDataObject;
	const args: IDataObject = {};
	for (const option of fields) {
		const value = option.required
			? context.getNodeParameter(option.name, itemIndex)
			: options[option.name];
		if (value !== undefined) args[option.name] = value;
	}
	return (await context.helpers.httpRequestWithAuthentication.call(context, 'branaApi', {
		url: studioApi + path,
		method,
		...(method === 'GET' ? { qs: args } : { body: args }),
		json: true,
		disableFollowRedirect: true,
		timeout: 300_000,
		ignoreHttpStatusErrors: true,
		returnFullResponse: true,
	})) as IN8nHttpFullResponse;
}

// n8n resolves version icons relative to the registered Brana.node.ts entry point.
const icon = 'file:brana.svg' as const;
export const baseDescription = {
	displayName: 'Brana',
	name: 'brana',
	group: ['output'],
	description: 'Connect to your company knowledge in Brana',
	icon,
} satisfies Omit<INodeTypeBaseDescription, 'defaultVersion'>;

export class BranaV1 implements INodeType {
	description: INodeTypeDescription = {
		...baseDescription,
		icon,
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		defaults: { name: 'Brana' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'branaApi', required: true }],
		properties: actionProperties,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];
		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			let response: IN8nHttpFullResponse;
			try {
				response = await requestItem(this, itemIndex);
			} catch (error) {
				// Invalid configuration or a request that never got an answer (network, timeout).
				const message = error instanceof Error ? error.message : String(error);
				if (!this.continueOnFail()) {
					throw new NodeOperationError(this.getNode(), message, { itemIndex });
				}
				output.push({ json: { error: message }, pairedItem: { item: itemIndex } });
				continue;
			}
			const body = (response.body ?? {}) as IDataObject;
			if (response.statusCode < 400) {
				output.push({ json: body, pairedItem: { item: itemIndex } });
				continue;
			}
			const message = failureReason(response.statusCode, body);
			const code = typeof body.code === 'string' ? body.code : undefined;
			if (!this.continueOnFail()) {
				throw new NodeApiError(this.getNode(), body as JsonObject, {
					itemIndex,
					message,
					httpCode: String(response.statusCode),
					...(code ? { description: `Brana error code: ${code}` } : {}),
				});
			}
			output.push({
				json: { error: message, ...(code ? { code } : {}), statusCode: response.statusCode },
				pairedItem: { item: itemIndex },
			});
		}
		return [output];
	}
}
