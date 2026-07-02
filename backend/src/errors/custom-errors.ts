import { StatusCodes } from 'http-status-codes';

export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly errorCode: string;
  readonly details?: any;

  constructor(message: string, details?: any) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.details = details;
  }
}

export class UnauthorizedError extends AppError {
  readonly statusCode = StatusCodes.UNAUTHORIZED;
  readonly errorCode = 'UNAUTHORIZED';
}

export class ForbiddenError extends AppError {
  readonly statusCode = StatusCodes.FORBIDDEN;
  readonly errorCode = 'FORBIDDEN';
}

export class NotFoundError extends AppError {
  readonly statusCode = StatusCodes.NOT_FOUND;
  readonly errorCode = 'NOT_FOUND';
}

export class BadRequestError extends AppError {
  readonly statusCode = StatusCodes.BAD_REQUEST;
  readonly errorCode = 'BAD_REQUEST';
}

export class InternalServerError extends AppError {
  readonly statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
  readonly errorCode = 'INTERNAL_SERVER_ERROR';
}
