import { SelectorOptions, State } from '@ngxs/store';
import { Injectable } from '@angular/core';

import { VariantStateModel } from './variant.types';
import { variantStateDefaults } from './variant.utils';

@SelectorOptions({ injectContainerState: false })
@State<VariantStateModel>({
    name: variantStateDefaults.sliceName,
    defaults: variantStateDefaults.defaults,
})
@Injectable()
export class VariantState {

}
