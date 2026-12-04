import type { IHttpRequestOptions, INodeProperties } from 'n8n-workflow';

export const studioApi = 'https://app.brana.one/api/v1';

type Action = {
	name: string;
	path: string;
	method: NonNullable<IHttpRequestOptions['method']>;
	fields: INodeProperties[];
};

const queryFile: INodeProperties = {
	displayName: 'File Path',
	name: 'path',
	type: 'string',
	default: '',
	required: true,
};

const outputFormat: INodeProperties = {
	displayName: 'Output Format',
	name: 'output_format',
	type: 'options',
	options: [
		{ name: 'CSV', value: 'csv' },
		{ name: 'JSON', value: 'json' },
		{ name: 'List', value: 'list' },
		{ name: 'Table', value: 'table' },
	],
	default: 'json',
};

export const actions: Record<string, Action> = {
	query_json_describe: {
		name: 'Describe JSON',
		path: '/query/json/describe',
		method: 'POST',
		fields: [queryFile],
	},
	query_describe: {
		name: 'Describe Spreadsheet',
		path: '/query/spreadsheet/describe',
		method: 'POST',
		fields: [queryFile],
	},
	query_run_jsonata: {
		name: 'Run JSONata Query',
		path: '/query/json/run',
		method: 'POST',
		fields: [
			queryFile,
			{
				displayName: 'Expression',
				name: 'expression',
				type: 'string',
				default: '',
				required: true,
			},
			outputFormat,
		],
	},
	query_run_sql: {
		name: 'Run SQL Query',
		path: '/query/spreadsheet/run',
		method: 'POST',
		fields: [
			queryFile,
			{ displayName: 'SQL', name: 'sql', type: 'string', default: '', required: true },
			outputFormat,
		],
	},
	whoami: { name: 'Get Identity', path: '/identity', method: 'GET', fields: [] },
	search: {
		name: 'Search Knowledge',
		path: '/search',
		method: 'POST',
		fields: [
			{ displayName: 'Category', name: 'type', type: 'string', default: '' },
			{ displayName: 'Folder Path', name: 'folderPath', type: 'string', default: '' },
			{
				displayName: 'Limit',
				name: 'size',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1 },
			},
			{ displayName: 'Query', name: 'query', type: 'string', default: '' },
		],
	},
	read_file: {
		name: 'Read File',
		path: '/files',
		method: 'GET',
		fields: [
			{ displayName: 'File Path', name: 'path', type: 'string', default: '', required: true },
			{
				displayName: 'Block Index',
				name: 'blockIndex',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
			},
			{
				displayName: 'Line Count',
				name: 'lineCount',
				type: 'number',
				default: 100,
				typeOptions: { minValue: 1 },
			},
			{
				displayName: 'Start Line',
				name: 'startLine',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1 },
			},
		],
	},
};

export const actionProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: Object.entries(actions)
			.map(([value, { name }]) => ({ name, value, action: name }))
			.sort((a, b) => a.name.localeCompare(b.name)),
		default: 'search',
	},
	...Object.entries(actions).flatMap(([name, { fields }]) => {
		const displayOptions = { show: { operation: [name] } };
		const optional = fields.filter((option) => !option.required);
		const required = fields
			.filter((option) => option.required)
			.map((option) => ({ ...option, displayOptions }));
		const options: INodeProperties = {
			displayName: 'Options',
			name: 'options',
			type: 'collection',
			placeholder: 'Add Option',
			default: {},
			options: optional,
			displayOptions,
		};
		return optional.length ? [...required, options] : required;
	}),
];
