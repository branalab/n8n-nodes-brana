import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';
import { studioApi } from '../nodes/Brana/v1/actions';

export class BranaApi implements ICredentialType {
	name = 'branaApi';
	displayName = 'Brana API';
	documentationUrl =
		'https://github.com/branalab/n8n-nodes-brana#credentials';
	icon = 'file:../nodes/Brana/brana.svg' as const;
	properties: INodeProperties[] = [
		{
			displayName: 'Bearer Token',
			name: 'token',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.token}}' } },
	};
	test: ICredentialTestRequest = {
		request: {
			url: studioApi + '/identity',
			method: 'GET',
		},
	};
}
