import type { INodeTypeBaseDescription, IVersionedNodeType } from 'n8n-workflow';
import { VersionedNodeType } from 'n8n-workflow';

import { BranaV1 } from './v1/BranaV1.node';

export class Brana extends VersionedNodeType {
	constructor() {
		const baseDescription: INodeTypeBaseDescription = {
			displayName: 'Brana',
			name: 'brana',
			icon: 'file:brana.svg',
			group: ['output'],
			description: 'Connect to your company knowledge in Brana',
			defaultVersion: 1,
		};
		const nodeVersions: IVersionedNodeType['nodeVersions'] = {
			1: new BranaV1(baseDescription),
		};

		super(nodeVersions, baseDescription);
	}
}
