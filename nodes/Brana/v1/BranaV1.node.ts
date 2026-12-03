import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeBaseDescription,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { actionProperties, actions, studioApi } from './actions';

// The versioned entry point supplies the icon through the base description.
// eslint-disable-next-line @n8n/community-nodes/icon-validation
export class BranaV1 implements INodeType {
	description: INodeTypeDescription;

	constructor(baseDescription: INodeTypeBaseDescription) {
		this.description = {
			...baseDescription,
			version: 1,
			defaults: { name: 'Brana' },
			inputs: [NodeConnectionTypes.Main],
			outputs: [NodeConnectionTypes.Main],
			usableAsTool: true,
			credentials: [{ name: 'branaApi', required: true }],
			properties: actionProperties,
		};
	}

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];
		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const operation = this.getNodeParameter('operation', itemIndex) as string;
				if (!Object.prototype.hasOwnProperty.call(actions, operation)) {
					throw new NodeOperationError(
						this.getNode(),
						'This Brana operation is unavailable over Studio REST',
						{ itemIndex },
					);
				}
				const { fields, method, path } = actions[operation];
				const options = this.getNodeParameter('options', itemIndex, {}) as IDataObject;
				const args: IDataObject = {};
				for (const option of fields) {
					const value = option.required
						? this.getNodeParameter(option.name, itemIndex)
						: options[option.name];
					if (value !== undefined) args[option.name] = value;
				}
				const result = (await this.helpers.httpRequestWithAuthentication.call(this, 'branaApi', {
					url: studioApi + path,
					method,
					...(method === 'GET' ? { qs: args } : { body: args }),
					json: true,
					disableFollowRedirect: true,
					timeout: 300_000,
				})) as IDataObject;
				output.push({ json: result, pairedItem: { item: itemIndex } });
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				if (!this.continueOnFail()) {
					throw new NodeOperationError(this.getNode(), message, { itemIndex });
				}
				output.push({ json: { error: message }, pairedItem: { item: itemIndex } });
			}
		}
		return [output];
	}
}
