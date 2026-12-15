<template>

  <div v-if="thismodel.valuetyp.toLowerCase() === 'checkbox' &&
    (!thismodel.listvalues || thismodel.listvalues.length == 0)">
    <q-checkbox :label="baseCompService.getLabelText(thismodel)" :id="'check' + thismodel.id"
      :ref="'ref' + thismodel.id.toString()" class="float-left" :style="'width: 100%; '" v-model="checked"
      :disable="!baseCompService.canEdit(thismodel, modus)" @update:model-value="onCheckboxChange"></q-checkbox>
  </div>
  <div v-else>
    <span class="">{{ baseCompService.getLabelText(thismodel) }}</span>
    <div class="q-pa-xs row ">
      <div class="col">
        <q-option-group :disable="modus == 'noedit'" :model-value="optionValue" class=""
          :type="isMultiCheck(thismodel) ? 'checkbox' : 'radio'"
          @update:model-value="onOptionChange" :options="getList(thismodel)" color="green" inline> </q-option-group>
      </div>
      <div class="col-2" v-if="canMemo(thismodel, modus)">
        <q-btn dense class="bg-blue-1 float-right q-mr-xs" rounded @click="expandMemo = !expandMemo"
          v-model="expandMemo">
          <q-icon :name="!expandMemo ? 'menu' : 'close'"></q-icon>
        </q-btn>
      </div>
    </div>

    <div class="q-pa-xs" v-if="expandMemo == true && canMemo(thismodel, modus)">
      <MemoComponent :dense="true" :readonly="baseCompService.isReadonly(thismodel)" :modus="modus" :canGrow="false"
        :showLabel="false" :model="thismodel"></MemoComponent>
    </div>

  </div>





</template>

<script lang="ts">
import { fieldnamedefintion, IStrDetailValue } from '../../Services/Interfaces';

import { CrudType, ModusEnum } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import ActionComponent from './ActionComponent.vue';
import store from 'src/store/store';

import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import MemoComponent from './MemoComponent.vue';

export default defineComponent({
  name: 'CheckBoxComponent',
  emits: ["onModelChanged", "childRefs"],
  components: { ActionComponent, BaseSubComponentService, MemoComponent },
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },

  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });

    const checked = ref(props.model.strvalue == '-1');
    const hasmemo = ref(props.model.memovalue != undefined && props.model.memovalue.length > 0);

    return {
      expandMemo: ref(hasmemo),
      thismodel,
      baseCompService,
      checked,
    };
  },
  watch: {
    thismodel: {
      handler(newValue, oldValue) {
        this.$emit('onModelChanged', newValue);
      },
      deep: true
    },
  },

  computed: {
    optionValue(): string | string[] {
      return this.isMultiCheck(this.thismodel)
        ? (this.thismodel.strvalue || '').split(';').filter(Boolean)
        : this.thismodel.strvalue;
    },
  },

  methods: {
    canMemo(field: IStrDetailValue, modus: string) {
      if (modus != ModusEnum.update) return;

      let typname = field.typname.toLowerCase();
      var felder = store.getters.felder[typname];
      if (felder == undefined) return false;
      var thisfld = felder.find((f: fieldnamedefintion) => f.fieldname == field.fieldname);
      return thisfld && thisfld.enablememo == true;
    },
    isMultiCheck(field: IStrDetailValue): boolean {
      if (field.valuetyp.toLowerCase().startsWith('multi')) {
        return true;
      }
      return false;
    },
    getList(field: IStrDetailValue): any[] {
      return field.listvalues.split(';').map((f) => {
        return { label: f, value: f };
      });
    },

    onCheckboxChange(newValue: any) {
      this.onUpdate(this.thismodel, newValue ? '-1' : '0');
    },

    onOptionChange(newValue: string | string[]) {
      const value = Array.isArray(newValue) ? newValue.join(';') : newValue;
      this.thismodel.strvalue = value;
      this.onUpdate(this.thismodel, value);
    },

    onUpdate(model: IStrDetailValue, option: string) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        this.thismodel.strvalue = option;
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
  },
});
</script>
