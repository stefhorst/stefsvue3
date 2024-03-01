<template>
  <div>
    <q-select closable append-to-body v-model="val" :options="lookups" attach style="height: 65%" option-label="name"
      @update:modelValue="onUpdate(val)" option-value="name" :label="thismodel.fieldname"
      :readonly="!baseCompService.canEdit(thismodel, modus)" single></q-select>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IFullText, IInfo, fieldnamedefintion, IdName } from '../../Services/Interfaces';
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
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    const val = ref<IdName>();


    const isLoading = ref(false);

    return {
      thismodel,
      lookups: ref<IdName[]>([]),
      baseCompService,
      isopen: ref(false),
      val,
      isLoading,
      isactivated: ref(false),
    };
  },

  methods: {
    onUpdate(model: IdName) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(this.thismodel)) {

        this.thismodel.crud = CrudType.updatestrvalue;
        this.thismodel.strvalue = model.id?.toString();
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

    },

    items(): IdName[] {
      return this.lookups;
    },
    load() {
      this.isactivated = true;
      let url = "ServiceTable/GetLookup?fieldname=" + this.thismodel.fieldname + "&typname=" + this.thismodel.typname;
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
