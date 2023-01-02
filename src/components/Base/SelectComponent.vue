<template>
  <div v-if="baseCompService && baseCompService.canShow(thismodel)">
    sel
    <!--   <q-select
      style="width: 5rem"
      closable
      append-to-body
      v-model="autovalue"
      :options="entries"
      dense
      attach
      chips
      deletable-chips
      option-label="name"
      @update:model-value="onPropertyChanged"
      :label="thismodel.fieldname"
      :readonly="!baseCompService.canEdit(thismodel, modus)"
      single
    ></q-select> -->
  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IFullText, IInfo } from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';
import { InfoType, CrudType } from '../../Services/enums';
import { dataService } from '../../Services/DataServices';
import store from 'src/store/store';
import { reactive, ref, defineComponent, inject } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'SelectComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ["onModelChanged"],
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    const count = ref(0);
    const autovalue = ref(null);
    const entries = new Array<IFullText>();
    const isLoading = ref(false);
    const descriptionLimit = ref(0);

    return {
      thismodel,
      baseCompService,
      isopen: ref(false),
      count,
      autovalue,
      entries,
      isLoading,
      descriptionLimit,
      isactivated: ref(false),
    };
  },

  methods: {
    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(this.thismodel)) {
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

    onPropertyChanged(value: any) {
      if (this.isactivated == false) return;

      // Items have already been loaded
      if (this.items != undefined && this.items.length > 0) return;

      // Items have alread been requested
      //  if (this.isLoading) return;

      this.isLoading = true;
      var url = 'Service/GetAutoCompleteValues';

      dataService.InitbyToken(store.getters.user.token);

      this.thismodel.filter = value;
      dataService
        .post<IStrDetailValue, IFullText[]>(url, this.thismodel)
        .then((res) => {
          this.entries = res;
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

    items(): IFullText[] {
      return this.entries;
    },

    mounted() {
      this.isactivated = true;
    },
  },
});
</script>
