import { NodeConnectionTypes } from 'n8n-workflow';
import type { INodeProperties, INodeType, INodeTypeDescription } from 'n8n-workflow';

const show = (resource: string, operation?: string) => ({
	show: operation ? { resource: [resource], operation: [operation] } : { resource: [resource] },
});

const qs = (name: string, value = `={{ $value || undefined }}`) => ({ send: { type: 'query' as const, property: name, value } });

const searchFilters: INodeProperties[] = [
	{ displayName: 'ZIP Code', name: 'zipCode', type: 'string', default: '', description: 'Location: a ZIP code, or City + State, or Latitude + Longitude + Radius', routing: qs('zipCode') },
	{ displayName: 'City', name: 'city', type: 'string', default: '', routing: qs('city') },
	{ displayName: 'State', name: 'state', type: 'string', default: '', placeholder: 'TX', description: '2-letter code. Market searches (any status except Off Market) accept State alone.', routing: qs('state') },
	{
		displayName: 'Status', name: 'status', type: 'options', default: 'forSale',
		options: [
			{ name: 'Any (All Homes)', value: '' },
			{ name: 'Coming Soon', value: 'comingSoon' },
			{ name: 'Contingent', value: 'contingent' },
			{ name: 'For Rent', value: 'forRent' },
			{ name: 'For Sale', value: 'forSale' },
			{ name: 'Off Market', value: 'offMarket' },
			{ name: 'Pending', value: 'pending' },
			{ name: 'Recently Sold', value: 'recentlySold' },
		],
		routing: qs('status'),
	},
	{ displayName: 'Limit', name: 'limit', type: 'number', typeOptions: { minValue: 1 }, default: 50, description: 'Max number of results to return', routing: qs('limit', '={{ $value }}') },
	{
		displayName: 'Filters', name: 'filters', type: 'collection', placeholder: 'Add Filter', default: {},
		options: [
			{ displayName: 'Confirmed Within Hours', name: 'confirmedWithinHours', type: 'number', default: 24, description: 'Only listings seen live within this many hours', routing: qs('confirmedWithinHours') },
			{ displayName: 'Latitude', name: 'latitude', type: 'number', typeOptions: { numberPrecision: 6 }, default: 0, routing: qs('latitude') },
			{ displayName: 'Longitude', name: 'longitude', type: 'number', typeOptions: { numberPrecision: 6 }, default: 0, routing: qs('longitude') },
			{ displayName: 'Max Beds', name: 'maxBeds', type: 'number', default: 0, routing: qs('maxBeds') },
			{ displayName: 'Max Price', name: 'maxPrice', type: 'number', default: 0, routing: qs('maxPrice') },
			{ displayName: 'Max Sqft', name: 'maxSqft', type: 'number', default: 0, routing: qs('maxSqft') },
			{ displayName: 'Min Baths', name: 'minBaths', type: 'number', default: 0, routing: qs('minBaths') },
			{ displayName: 'Min Beds', name: 'minBeds', type: 'number', default: 0, routing: qs('minBeds') },
			{ displayName: 'Min Price', name: 'minPrice', type: 'number', default: 0, routing: qs('minPrice') },
			{ displayName: 'Min Sqft', name: 'minSqft', type: 'number', default: 0, routing: qs('minSqft') },
			{ displayName: 'Min Year Built', name: 'minYearBuilt', type: 'number', default: 0, routing: qs('minYearBuilt') },
			{ displayName: 'Offset', name: 'offset', type: 'number', default: 0, routing: qs('offset') },
			{ displayName: 'Order', name: 'order', type: 'options', default: 'asc', options: [{ name: 'Ascending', value: 'asc' }, { name: 'Descending', value: 'desc' }], routing: qs('order') },
			{
				displayName: 'Property Type', name: 'propertyType', type: 'options', default: 'singleFamily',
				options: ['singleFamily', 'condo', 'townhouse', 'multiFamily', 'land', 'manufactured', 'apartment', 'coop', 'other']
					.map((v) => ({ name: v.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), value: v })),
				routing: qs('propertyType'),
			},
			{ displayName: 'Radius (Miles)', name: 'radius', type: 'number', default: 5, routing: qs('radius') },
			{
				displayName: 'Sort By', name: 'sort', type: 'options', default: 'listPrice',
				options: [
					{ name: 'Distance', value: 'distance' },
					{ name: 'Last Updated', value: 'lastUpdated' },
					{ name: 'List Price', value: 'listPrice' },
					{ name: 'Living Area', value: 'livingArea' },
					{ name: 'Year Built', value: 'yearBuilt' },
				],
				routing: qs('sort'),
			},
		],
	},
];

export class Straply implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Straply',
		name: 'straply',
		icon: { light: 'file:straply.svg', dark: 'file:straply.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
		description: 'Daily-fresh data on 140M+ U.S. homes: listings, sales, rents, estimates, market stats and changes',
		defaults: { name: 'Straply' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'straplyApi', required: true }],
		requestDefaults: { baseURL: 'https://api.straply.com', headers: { Accept: 'application/json' } },
		properties: [
			{
				displayName: 'Resource', name: 'resource', type: 'options', noDataExpression: true, default: 'property',
				options: [
					{ name: 'Change', value: 'change' },
					{ name: 'Market', value: 'market' },
					{ name: 'Property', value: 'property' },
				],
			},
			// ---------------- Property
			{
				displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true, displayOptions: show('property'), default: 'search',
				options: [
					{ name: 'Get', value: 'get', action: 'Get a property', description: 'Full record by Straply ID: price and tax history, estimates, rent, MLS number',
						routing: { request: { method: 'GET', url: '=/v1/properties/{{ encodeURIComponent($parameter.propertyId) }}' }, output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] } } },
					{ name: 'Look Up by Address', value: 'lookup', action: 'Look up a property by address', description: 'Find a home by street address',
						routing: { request: { method: 'GET', url: '/v1/properties/lookup' }, output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] } } },
					{ name: 'Search', value: 'search', action: 'Search properties', description: 'Search homes by location and filters',
						routing: { request: { method: 'GET', url: '/v1/properties' }, output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] } } },
				],
			},
			{ displayName: 'Property ID', name: 'propertyId', type: 'string', required: true, default: '', placeholder: 'stp_q16Nglo213', displayOptions: show('property', 'get') },
			...(['streetAddress', 'zipCode', 'city', 'state'].map((n) => ({
				displayName: { streetAddress: 'Street Address', zipCode: 'ZIP Code', city: 'City', state: 'State' }[n] as string,
				name: `lookup_${n}`, type: 'string' as const, default: '', required: n === 'streetAddress',
				description: n === 'streetAddress' ? 'Including unit, e.g. 2520 Bluebonnet Ln #52' : 'Give ZIP Code, or City + State',
				displayOptions: show('property', 'lookup'), routing: qs(n),
			}))),
			...searchFilters.map((p) => ({ ...p, displayOptions: show('property', 'search') })),
			// ---------------- Market
			{
				displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true, displayOptions: show('market'), default: 'get',
				options: [{ name: 'Get', value: 'get', action: 'Get market stats for a ZIP code', routing: { request: { method: 'GET', url: '=/v1/markets/{{ $parameter.marketZip }}' } } }],
			},
			{ displayName: 'ZIP Code', name: 'marketZip', type: 'string', required: true, default: '', placeholder: '78704', displayOptions: show('market', 'get') },
			// ---------------- Change
			{
				displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true, displayOptions: show('change'), default: 'getMany',
				options: [
					{ name: 'Get Many', value: 'getMany', action: 'Get recent changes', description: 'New listings, price cuts, pending, sold, delisted',
						routing: { request: { method: 'GET', url: '/golden/changes' }, output: { postReceive: [{ type: 'rootProperty', properties: { property: 'changes' } }] } } },
					{ name: 'Get Summary', value: 'summary', action: 'Get a summary of changes', description: 'Counts of each change type',
						routing: { request: { method: 'GET', url: '/golden/changes/summary' } } },
				],
			},
			{ displayName: 'Days', name: 'days', type: 'number', required: true, typeOptions: { minValue: 1, maxValue: 30 }, default: 1, displayOptions: show('change'), routing: qs('days', '={{ $value }}') },
			{ displayName: 'Limit', name: 'changeLimit', type: 'number', required: true, typeOptions: { minValue: 1 }, default: 100, description: 'Max number of results to return', displayOptions: show('change', 'getMany'), routing: qs('limit', '={{ $value }}') },
			{
				displayName: 'Options', name: 'changeOptions', type: 'collection', placeholder: 'Add Option', default: {}, displayOptions: show('change', 'getMany'),
				options: [
					{ displayName: 'Change Types', name: 'changeType', type: 'string', default: '', placeholder: 'new_listing,price_cut,just_sold', description: 'Comma-separated, e.g. new_listing, price_cut, price_increase, went_pending, just_sold, back_on_market, delisted', routing: qs('change_type') },
					{ displayName: 'State', name: 'changeState', type: 'string', default: '', placeholder: 'TX', routing: qs('state') },
					{ displayName: 'ZIP Code', name: 'changeZip', type: 'string', default: '', routing: qs('zip') },
				],
			},
		],
	};
}
