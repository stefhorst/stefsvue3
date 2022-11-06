<template>
  <div v-if="canShow(thismodel)">
    <b-container >
      <b-form-group
      :id="'labelframe' + thismodel.id"
      label-cols-sm="2"
      label-cols-lg="2"
      style="color:  darkblue; "
      v-b-tooltip.hover :title="thismodel.tooltip">
      <div  center v-html="thismodel.memovalue"></div>
    </b-form-group>
    </b-container>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IStrDetailValue } from '@/Services/Interfaces';
import { globalUpdateDetailService } from '@/Services/GlobalService';
import { InfoType, CrudType } from '@/Services/enums';
import BaseSubComponent from './BaseSubComponent.vue';


@Component({ components: { BaseSubComponent } })
export default class IFrameComponent extends BaseSubComponent {

    constructor()
    {
        super();
        this.name = 'IFrameComponent';

        this.model = <IStrDetailValue>{};
    }

   name : string;




   onUpdate(model: any) {
      if (this.canUpdate(model)) {
      {
        model.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(model);
      }
    }
   }

    data()  {
        return {
            thismodel:  this.model,
        }
    }


  computed() {
  };


}
</script>

