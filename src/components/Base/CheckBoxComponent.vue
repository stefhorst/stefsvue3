<template >
  <div v-if="canShow(thismodel)">
    <b-form-group
      :id="'labelcheck' + thismodel.id"
      label-cols-sm="2"
      label-cols-lg="2"
      style="color:  darkblue; "
      :label="thismodel.fieldname"
      :label-for="'check' + thismodel.id"
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >

      <b-input-group>
        <b-input-group-prepend v-if="showAction(thismodel)">
          <b-button size="sm" @click="canAction = !canAction" variant="transparent"><b-img-lazy :src="loadActionImage()" ></b-img-lazy></b-button>
        </b-input-group-prepend>

        <div v-if="thismodel.valuetyp.toLowerCase() === 'checkbox' && ( !thismodel.listvalues  ||  thismodel.listvalues.length == 0  )  ">
          <v-checkbox
           :id="'check' + thismodel.id"
           v-model="checked"
           @change="onCheckboxChange"
    ></v-checkbox>

        </div>
        <div v-else>
          <b-form-checkbox
            v-for="option in getList(thismodel)"
            v-model="thismodel.strvalue"
            :key="option"
            :value="option"
            name="flavour-3a"
            inline
            @change="onUpdate(thismodel, option)"
          >{{ option }}</b-form-checkbox>
        </div>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IStrDetailValue } from '@/Services/Interfaces';

import { InfoType, CrudType } from '@/Services/enums';
import { globalUpdateDetailService } from '@/Services/GlobalService';
import ActionComponent from './ActionComponent.vue';
import BaseSubComponent from './BaseSubComponent.vue';

@Component({ components: { ActionComponent, BaseSubComponent } })
export default class CheckBoxComponent extends BaseSubComponent {
  constructor() {
    super();
    this.name = 'CheckBoxComponent';
    this.thismodel = <IStrDetailValue>{};
    this.checked = false;

  }

  checked : boolean;

  getList(field: IStrDetailValue): string[] {
    if (field.valuetyp.toLowerCase() == 'checkbox') {

    }

    return field.listvalues.split(';');
  }




  thismodel: IStrDetailValue;


 onCheckboxChange(newValue : any, oldValue: any)
 {
    this.onUpdate(this.thismodel, (newValue ? '-1' : '0') );
 }


  onUpdate(model: IStrDetailValue, option: string) {
    if (this.canUpdate(model)) {
      this.thismodel.strvalue = option;
      this.thismodel.crud = CrudType.updatestrvalue;
      globalUpdateDetailService.sendMessage(this.thismodel);
    }
  }

  data() {
    return {
      thismodel: this.model,
      canAction: false,
      checked :  ( this.model != undefined && this.model.strvalue === '-1' ? true : false) ,
    };
  }

  computed() {}
}
</script>

