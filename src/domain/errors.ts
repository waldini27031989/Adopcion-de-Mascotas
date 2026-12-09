// Domain errors. Messages shown to users are resolved from `code` in i18n/es.ts.

export type DomainErrorCode =
  | 'validation'
  | 'not_found'
  | 'version_conflict'
  | 'storage_full'
  | 'corrupt_data'
  | 'rule_violation';

export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'DomainError';
    this.code = code;
  }
}
