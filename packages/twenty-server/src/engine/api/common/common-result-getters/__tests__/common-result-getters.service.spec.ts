import { Test } from '@nestjs/testing';
import {
  FieldMetadataType,
  FileFolder,
  RelationType,
} from 'twenty-shared/types';

import { CommonResultGettersService } from 'src/engine/api/common/common-result-getters/common-result-getters.service';
import { FileUrlService } from 'src/engine/core-modules/file/file-url/file-url.service';
import { createEmptyFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/constant/create-empty-flat-entity-maps.constant';
import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { addFlatEntityToFlatEntityMapsOrThrow } from 'src/engine/metadata-modules/flat-entity/utils/add-flat-entity-to-flat-entity-maps-or-throw.util';
import { getFlatFieldMetadataMock } from 'src/engine/metadata-modules/flat-field-metadata/__mocks__/get-flat-field-metadata.mock';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { getFlatObjectMetadataMock } from 'src/engine/metadata-modules/flat-object-metadata/__mocks__/get-flat-object-metadata.mock';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';

const buildFlatEntityMaps = <
  TFlatEntity extends FlatFieldMetadata | FlatObjectMetadata,
>(
  flatEntities: TFlatEntity[],
): FlatEntityMaps<TFlatEntity> =>
  flatEntities.reduce<FlatEntityMaps<TFlatEntity>>(
    (flatEntityMaps, flatEntity) =>
      addFlatEntityToFlatEntityMapsOrThrow({ flatEntity, flatEntityMaps }),
    createEmptyFlatEntityMaps(),
  );

const attachmentsField = getFlatFieldMetadataMock({
  universalIdentifier: 'company-attachments',
  objectMetadataId: 'company',
  type: FieldMetadataType.RELATION,
  name: 'attachments',
  settings: { relationType: RelationType.ONE_TO_MANY },
  relationTargetObjectMetadataId: 'attachment',
});

const fileField = getFlatFieldMetadataMock({
  universalIdentifier: 'attachment-file',
  objectMetadataId: 'attachment',
  type: FieldMetadataType.FILES,
  name: 'file',
});

const previewField = getFlatFieldMetadataMock({
  universalIdentifier: 'attachment-preview-attachment',
  objectMetadataId: 'attachment',
  type: FieldMetadataType.MORPH_RELATION,
  name: 'previewAttachment',
  morphId: 'attachment-preview',
  settings: { relationType: RelationType.MANY_TO_ONE },
  relationTargetObjectMetadataId: 'attachment',
});

const company = getFlatObjectMetadataMock({
  id: 'company',
  universalIdentifier: 'company',
  nameSingular: 'company',
  fieldIds: [attachmentsField.id],
});

const attachment = getFlatObjectMetadataMock({
  id: 'attachment',
  universalIdentifier: 'attachment',
  nameSingular: 'attachment',
  fieldIds: [fileField.id, previewField.id],
});

describe('CommonResultGettersService', () => {
  it('signs files through aliased and nested morph relations', async () => {
    const signFileByIdUrl = jest.fn().mockResolvedValue('signed-url');
    const module = await Test.createTestingModule({
      providers: [
        CommonResultGettersService,
        { provide: FileUrlService, useValue: { signFileByIdUrl } },
      ],
    }).compile();
    const service = module.get(CommonResultGettersService);

    const previewFile = { fileId: 'file-2', label: 'b.png', extension: 'png' };
    const previewAttachment = { id: 'attachment-2', file: [previewFile] };

    const processedRecord = await service.processRecord({
      record: {
        id: 'company-1',
        files: [
          {
            id: 'attachment-1',
            file: [{ fileId: 'file-1', label: 'a.png', extension: 'png' }],
            previewAttachment,
          },
        ],
      },
      flatObjectMetadata: company,
      flatObjectMetadataMaps: buildFlatEntityMaps([company, attachment]),
      flatFieldMetadataMaps: buildFlatEntityMaps([
        attachmentsField,
        fileField,
        previewField,
      ]),
      workspaceId: 'workspace-id',
      selection: {
        columns: {},
        aggregates: {},
        relations: {
          files: {
            fieldName: 'attachments',
            selection: {
              columns: {},
              aggregates: {},
              relations: {
                previewAttachment: {
                  fieldName: previewField.name,
                  selection: { columns: {}, aggregates: {}, relations: {} },
                },
              },
            },
          },
        },
      },
    });

    expect(processedRecord.files).toEqual([
      {
        id: 'attachment-1',
        file: [
          {
            fileId: 'file-1',
            label: 'a.png',
            extension: 'png',
            url: 'signed-url',
          },
        ],
        previewAttachment: {
          ...previewAttachment,
          file: [{ ...previewFile, url: 'signed-url' }],
        },
      },
    ]);
    expect(signFileByIdUrl).toHaveBeenCalledTimes(2);
    expect(signFileByIdUrl).toHaveBeenCalledWith({
      fileId: 'file-1',
      workspaceId: 'workspace-id',
      fileFolder: FileFolder.FilesField,
    });
  });
});
