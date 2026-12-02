import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { type FieldAddressValue } from '@/object-record/record-field/ui/types/FieldMetadata';
import { addressFieldValueSchema } from '@/object-record/record-field/ui/validation-schemas/addressFieldValueSchema';
import { isNonEmptyString, isNumber } from '@sniptt/guards';
import { FieldMetadataType } from '~/generated-metadata/graphql';
import { stripSimpleQuotesFromString } from '~/utils/string/stripSimpleQuotesFromString';

const stripDefaultValueQuotes = (value: string | null | undefined) =>
  isNonEmptyString(value) ? stripSimpleQuotesFromString(value) : '';

export const getRecordFormAddressFieldDefaultValue = (
  fieldMetadataItem: Pick<FieldMetadataItem, 'type' | 'defaultValue'>,
): FieldAddressValue | undefined => {
  if (fieldMetadataItem.type !== FieldMetadataType.ADDRESS) {
    return undefined;
  }

  const parsedDefaultValue = addressFieldValueSchema.safeParse(
    fieldMetadataItem.defaultValue,
  );

  if (!parsedDefaultValue.success) {
    return undefined;
  }

  const defaultValue = parsedDefaultValue.data;

  const address: FieldAddressValue = {
    addressStreet1: stripDefaultValueQuotes(defaultValue.addressStreet1),
    addressStreet2: stripDefaultValueQuotes(defaultValue.addressStreet2),
    addressCity: stripDefaultValueQuotes(defaultValue.addressCity),
    addressState: stripDefaultValueQuotes(defaultValue.addressState),
    addressPostcode: stripDefaultValueQuotes(defaultValue.addressPostcode),
    addressCountry: stripDefaultValueQuotes(defaultValue.addressCountry),
    addressLat: defaultValue.addressLat,
    addressLng: defaultValue.addressLng,
  };

  const hasDefaultSubFieldValue = Object.values(address).some(
    (subFieldValue) =>
      isNonEmptyString(subFieldValue) || isNumber(subFieldValue),
  );

  return hasDefaultSubFieldValue ? address : undefined;
};
