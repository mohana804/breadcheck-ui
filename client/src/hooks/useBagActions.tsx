import { each } from 'lodash';

import { dispatchResponseMessage } from '@/helpers/common/api';
import bagAPI from '@/redux/actions/bagAPI';
import { IBagConfig, ILineItem } from '@/types/catalog';
import { preparePayload } from '@/utils/bagUtils';

import useAppDispatch from './useAppDispatch';

export const useBagActions = () => {
  const dispatch = useAppDispatch();

  const updateBag = async (
    configuration: IBagConfig,
    lineItems: ILineItem[],
    status: string,
    isSyncAllSheets = false
  ) => {
    const payload = preparePayload(configuration, lineItems, status);

    // console.log({ payload });

    await dispatch(bagAPI.endpoints.updateBag.initiate(payload));

    if (isSyncAllSheets) {
      syncAllSheets(configuration?.id);
    }
    dispatchResponseMessage({
      response: '',
      entity: 'Bag',
      messageType: 'info',
      name: '',
      infoMessage: <>Bag changes are saved successfully</>
    });
  };

  const syncAllSheets = (parentConfigID: string) => {
    dispatch(bagAPI.endpoints.getSheetsByConfigId.initiate(parentConfigID)).then((sheetsResponse: any) => {
      each(sheetsResponse?.data, (sheet) => {
        const queryRef = dispatch(bagAPI.endpoints.getBagBySheetId.initiate(sheet.sheetId));
        queryRef.unsubscribe();
      });
    });
  };

  return { updateBag };
};
