import { getRecordFormAddressFieldDefaultValue } from '@/object-record/record-form/utils/getRecordFormAddressFieldDefaultValue';
import { FieldMetadataType } from '~/generated-metadata/graphql';

const STORED_EMPTY_ADDRESS_DEFAULT = {
  addressStreet1: null,
  addressStreet2: null,
  addressCity: null,
  addressState: null,
  addressPostcode: null,
  addressCountry: null,
  addressLat: null,
  addressLng: null,
};

describe('getRecordFormAddressFieldDefaultValue', () => {
  it('prefills the default country without its storage quotes', () => {
    expect(
      getRecordFormAddressFieldDefaultValue({
        type: FieldMetadataType.ADDRESS,
        defaultValue: {
          ...STORED_EMPTY_ADDRESS_DEFAULT,
          addressCountry: "'Portugal'",
        },
      }),
    ).toEqual({
      addressStreet1: '',
      addressStreet2: '',
      addressCity: '',
      addressState: '',
      addressPostcode: '',
      addressCountry: 'Portugal',
      addressLat: null,
      addressLng: null,
    });
  });

  it('returns undefined when every default sub-field is empty', () => {
    expect(
      getRecordFormAddressFieldDefaultValue({
        type: FieldMetadataType.ADDRESS,
        defaultValue: STORED_EMPTY_ADDRESS_DEFAULT,
      }),
    ).toBeUndefined();
  });

  it('returns undefined when the field has no default value', () => {
    expect(
      getRecordFormAddressFieldDefaultValue({
        type: FieldMetadataType.ADDRESS,
        defaultValue: null,
      }),
    ).toBeUndefined();
  });

  it('ignores fields that are not addresses', () => {
    expect(
      getRecordFormAddressFieldDefaultValue({
        type: FieldMetadataType.TEXT,
        defaultValue: "'Portugal'",
      }),
    ).toBeUndefined();
  });
});
