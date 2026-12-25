<template>
  <div>
    <q-select closable append-to-body v-model="val" :options="lookups" attach style="height: 65%" option-label="name"
      @update:model-value="onUpdate" :label="thismodel.fieldname"
      :readonly="!baseCompService.canEdit(thismodel, modus)" single></q-select>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IInfo, IdName } from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';
import { InfoType, CrudType } from '../../Services/enums';
import { dataService } from '../../Services/DataServices';
import { reactive, ref, defineComponent, inject, watch } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'SelectForeignKeyComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ['onModelChanged'],
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      throw new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    const val = ref<IdName | null>(null);
    const lookups = ref<IdName[]>([]);
    watch(() => props.model, (newVal) => {
      Object.assign(thismodel, newVal);
      val.value = lookups.value.find((item) => item.id == Number(newVal.strvalue)) ?? null;
    });


    const isLoading = ref(false);

    return {
      thismodel,
      lookups,
      baseCompService,
      isopen: ref(false),
      val,
      isLoading,
      isactivated: ref(false),
    };
  },

  methods: {
    onUpdate(model: IdName | null) {
      this.$emit('onModelChanged', this.thismodel);
      if (this.baseCompService.canUpdate(this.thismodel)) {

        this.thismodel.crud = CrudType.updatestrvalue;
        this.thismodel.strvalue = model?.id?.toString() ?? '';
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },

    onPropertyChanged(value: any) {
      if (this.isactivated == false) return;

      if (this.items != undefined && this.items.length > 0) return;


      this.isLoading = true;

    },

    items(): IdName[] {
      return this.lookups;
    },
    load() {
      this.isactivated = true;
      const params = new URLSearchParams({
        fieldname: this.thismodel.fieldname,
        typname: this.thismodel.typname,
      });
      const url = `ServiceTable/GetLookup?${params.toString()}`;
      this.isLoading = true;
      dataService
        .get<IdName[]>(url)
        .then((res) => {
          this.lookups = res;
          this.val = this.lookups.find(f => this.thismodel.strvalue && f.id == Number(this.thismodel.strvalue));
        }).catch((err) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Werte zum Auswählen konnten nicht geholt werden.',
            type: InfoType.error,
            error: err,
          });
        }).finally(() => (this.isLoading = false));

    }
  },



  mounted() {
    this.load();
  },

  watch: {
    model(value) {
      this.load();
    },
  },


});
</script>
