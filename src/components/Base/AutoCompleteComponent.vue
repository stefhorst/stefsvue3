<template>
  <div v-if="basecomponent && basecomponent.canShow(thismodel)">
    <q-select
      filled
      dense
      color="blue-6"
      v-model="thismodel.strvalue"
      use-input
      fill-input
      input-debounce="0"
      hide-selected
      :options="options"
      @filter="filterFn"
      @input-value="setModel"
      style="width: 100%"
      emit-value
      map-options
    >
      <template v-slot:no-option>
        <q-item>
          <q-item-section class="text-grey-2"> Nix </q-item-section>
        </q-item>
      </template>
    </q-select>
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IFullText,
  IInfo,
  IUser,
} from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';
import { InfoType, CrudType } from '../../Services/enums';

import { dataService } from '../../Services/DataServices';
import { defineComponent, inject, ref, reactive } from 'vue';
import BaseSubComponent from './BaseSubComponent';

export default defineComponent({
  name: 'AutoCompleteComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;

    const user = ref(<IUser>{});
    const isactivated = ref(false);

    const canAction = ref(false);

    const thismodel = reactive({ ...props.model });
    const autovalue = ref({ ...props.model });
    const isLoading = ref(false);
    const options = ref(new Array<string>());
    const entries = ref(new Array<IFullText>());

    return {
      user,
      isactivated,
      canAction,
      thismodel,
      autovalue,
      isLoading,
      options,
      basecomponent,
      entries,
    };
  },
  methods: {
    filterFn(val: any, update: any, abort: any) {
      this.strsearch(val);
      update(() => {
        if (this.entries) {
          this.options = [...this.entries.map((f) => f.keyword)];
        }
      });
    },

    setModel(val: any) {
      this.thismodel.strvalue = val;
    },

    onUpdate(model: any) {
      if (this.basecomponent.canUpdate(this.thismodel)) {
        if (this.thismodel.valuetyp.toLowerCase() == 'innerlink') {
          if (model.base_id == undefined) {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Bitte auch eine Verknüpfung auswählen.. nicht wahr.',
              type: InfoType.warning,
              error: 'Link unbekannt',
            });
          } else {
            this.thismodel.crud = CrudType.updatechildbaseid;
            this.thismodel.child_base_id = model.base_id;
            this.thismodel.strvalue = model.search;
          }
        } else {
          this.thismodel.crud = CrudType.updatestrvalue;
          this.thismodel.strvalue =
            model.base_id != undefined ? model.search : model;
        }

        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },

    items(): string[] {
      return this.options;
    },

    strsearch(value: any) {
      if (this.isactivated == false) return;

      // Items have already been loaded
      if (
        this.options != undefined &&
        value &&
        this.options.filter((t) => t.startsWith(value.toLowerCase())).length > 0
      )
        return;

      // Items have already been requested
      if (this.isLoading) return;

      this.isLoading = true;
      var url = 'Service/GetAutoCompleteValues';

      dataService.InitbyToken(this.user.token);

      this.thismodel.filter = !value ? '' : value;
      dataService
        .post<IStrDetailValue, IFullText[]>(url, this.thismodel)
        .then((res) => {
          this.entries = res;
          this.options = [...this.entries.map((f) => f.keyword)];
          this.isLoading = false;
        })
        .catch((err) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Werte zum vervollständigen konnten nicht geholt werden.',
            type: InfoType.warning,
            error: err,
          });
        })
        .finally(() => (this.isLoading = false));
    },
  },

  mounted() {
    this.isactivated = true;
  },
});
</script>
