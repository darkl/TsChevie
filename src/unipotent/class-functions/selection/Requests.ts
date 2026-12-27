import type { OrdinaryComparisonRequest } from './Types.js';

/** Interrupt preparation before using an unmarked transport. */
export class ComparisonNeeded extends RangeError {
  readonly request: OrdinaryComparisonRequest;
  constructor(request: OrdinaryComparisonRequest) {
    super(
      'Select the ' + request.kind + ' comparison with nextComparison before evaluating this pair',
    );
    this.request = request;
  }
}
