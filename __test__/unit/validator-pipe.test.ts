import { beforeEach, describe, test, expect } from 'vitest';
import { ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { IsString, IsNotEmpty } from 'class-validator';
import { ValidatorPipe } from '../../src/validator/validator.pipe';

class TestDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}

describe('ValidatorPipe', () => {
  let pipe: ValidatorPipe;

  beforeEach(() => {
    pipe = new ValidatorPipe();
  });

  describe('Bypass validation (metatype absent or primitive)', () => {
    test('returns value as-is when metatype is undefined', async () => {
      const value = { name: '' };
      const metadata = { metatype: undefined } as ArgumentMetadata;
      const result = await pipe.transform(value, metadata);
      expect(result).toBe(value);
    });

    test.each([
      ['String', String, 'hello'],
      ['Number', Number, 42],
      ['Boolean', Boolean, true],
      ['Array', Array, [1, 2, 3]],
      ['Object', Object, { foo: 'bar' }],
    ])(
      'Returns value as-is when metatype is %s',
      async (_label, metatype, value) => {
        const metadata: ArgumentMetadata = {
          metatype: metatype as ArgumentMetadata['metatype'],
          type: 'body',
        };
        const result = await pipe.transform(value, metadata);
        expect(result).toBe(value);
      },
    );
  });

  describe('Validation with DTO metatype', () => {
    test('passes through valid DTO data', async () => {
      const value = { name: 'Alice' };
      const metadata: ArgumentMetadata = { metatype: TestDto, type: 'body' };
      const result = await pipe.transform(value, metadata);
      expect(result).toBe(value);
    });

    test('throws BadRequestException for invalid DTO data', async () => {
      const value = { name: '' };
      const metadata: ArgumentMetadata = { metatype: TestDto, type: 'body' };
      await expect(pipe.transform(value, metadata)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
