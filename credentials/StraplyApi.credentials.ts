import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, Icon, INodeProperties } from 'n8n-workflow';

export class StraplyApi implements ICredentialType {
	name = 'straplyApi';
	displayName = 'Straply API';
	icon: Icon = { light: 'file:../nodes/Straply/straply.svg', dark: 'file:../nodes/Straply/straply.dark.svg' };
	documentationUrl = 'https://straply.com/docs/getting-started';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Your key from https://straply.com/dashboard',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};
	test: ICredentialTestRequest = {
		request: { baseURL: 'https://api.straply.com', url: '/v1/markets/10001' },
	};
}
