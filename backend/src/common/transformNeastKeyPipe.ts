import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
} from '@nestjs/common';

@Injectable()
export class TransformNestedKeysPipe
  implements PipeTransform
{
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'query') {
      return this.transformNestedKeys(value);
    }
    return value;
  }

  private transformNestedKeys(obj: any) {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    const result: Record<string, any> = {};

    for (const key in obj) {
      let value = obj[key];

      // Keep search parameters as strings
      if (key === 'search') {
        result[key] = value;
        continue;
      }

      // Keep search parameters as strings
      if (key === 'search') {
        result[key] = value;
        continue;
      }

      // Convert boolean strings to actual booleans
      if (value === 'true') {
        value = true;
      } else if (value === 'false') {
        value = false;
      }
      // Convert numeric strings to numbers
      else if (
        !isNaN(Number(value)) &&
        value.trim() !== ''
      ) {
        value = Number(value);
      }

      const match = key.match(/^(.+?)\[(\d+|\w+)\]$/);
      if (match) {
        const parentKey = match[1];
        const childKey = match[2];
        const isArrayIndex = !isNaN(Number(childKey));

        if (!result[parentKey]) {
          result[parentKey] = isArrayIndex ? [] : {};
        }

        let value = obj[key];

        // Convert boolean strings to actual booleans
        if (value === 'true') {
          value = true;
        } else if (value === 'false') {
          value = false;
        }
        // Convert numeric strings to numbers and not a search parameter
        else if (
          isArrayIndex &&
          typeof value === 'string' &&
          value.trim() !== '' &&
          !isNaN(Number(value)) &&
          parentKey !== 'search'
        ) {
          value = Number(value);
        }

        if (isArrayIndex) {
          result[parentKey][Number(childKey)] = value;
        } else {
          result[parentKey][childKey] = value;
        }
      } else {
        let currentValue = obj[key];
        // Convert boolean strings to actual booleans
        if (currentValue === 'true') {
          currentValue = true;
        } else if (currentValue === 'false') {
          currentValue = false;
        }
        // Convert numeric strings to numbers
        else if (
          typeof currentValue === 'string' &&
          currentValue.trim() !== '' &&
          !isNaN(Number(currentValue)) &&
          key !== 'search'
        ) {
          currentValue = Number(currentValue);
        }
        result[key] = currentValue;
      }
    }
    return result;
  }
}
