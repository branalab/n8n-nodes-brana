import type { IVersionedNodeType } from 'n8n-workflow';
import { VersionedNodeType } from 'n8n-workflow';

import { baseDescription, BranaV1 } from './v1/BranaV1.node';

export class Brana extends VersionedNodeType {
	constructor() {
		const nodeVersions: IVersionedNodeType['nodeVersions'] = {
			1: new BranaV1(),
		};

		super(nodeVersions, { ...baseDescription, defaultVersion: 1 });
	}
}
