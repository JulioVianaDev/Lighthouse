/**
 * Type definitions for Elasticsearch queries
 */

export interface ElasticsearchWildcardQuery {
  wildcard: {
    [key: string]: string;
  };
}

export interface ElasticsearchRangeQuery {
  range: {
    [key: string]: {
      gte?: number;
      lte?: number;
      gt?: number;
      lt?: number;
    };
  };
}

export type ElasticsearchMustQuery = ElasticsearchWildcardQuery | ElasticsearchRangeQuery;

export interface ElasticsearchBoolQuery {
  bool: {
    must?: ElasticsearchMustQuery[];
    should?: ElasticsearchWildcardQuery[];
    minimum_should_match?: number;
  };
}

export interface ElasticsearchQuery {
  bool: {
    must?: ElasticsearchMustQuery[];
    should?: ElasticsearchWildcardQuery[];
    minimum_should_match?: number;
  };
}

export interface ElasticsearchSortItem {
  [key: string]: {
    order: 'asc' | 'desc';
  };
}

export type ElasticsearchSort = ElasticsearchSortItem[];
