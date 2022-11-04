<template>
  <div>
    <div>
      <b-form-group
        :id="'labelurl' + thismodel.id"
        label-cols-sm="2"
        label-cols-lg="2"
        style="color:  darkblue; "
        :label="thismodel.fieldname"
        :label-for="'url' + thismodel.id"
        v-b-tooltip.hover
        :title="thismodel.tooltip"
        :description="canEdit(thismodel) && hasUrlTitel(thismodel)  ? thismodel.strvalue : ''"
      >
        <div v-if="!canEdit(thismodel)">
          <b-input-group>
            <b-form-input
              :id="'url' + thismodel.id"
              type="text"
              plaintext
              :value="( thismodel.strvalue == undefined ||  thismodel.strvalue.length == 0 ? thismodel.memovalue : thismodel.strvalue)"
            ></b-form-input>
            <b-input-group-append v-if="thismodel.memovalue">
              <b-button
                class="float-right sm"
                variant="outline-success"
                :href="thismodel.memovalue"
              >Goto</b-button>
            </b-input-group-append>
          </b-input-group>


        </div>
        <div v-if="canEdit(thismodel)">
          <b-input-group>
            <b-input-group-prepend v-if="showAction(thismodel)">
              <b-button size="sm" @click="canAction = !canAction" variant="transparent">
                <b-img-lazy :src="loadActionImage()"></b-img-lazy>
              </b-button>
            </b-input-group-prepend>

            <b-form-textarea
              :ref="'ref' + thismodel.id.toString()"
              rows="1"
              max-rows="4"
              :id="'urlmemo' + thismodel.id"
              v-model="thismodel.memovalue"
              @change="onUpdate(thismodel)"
            ></b-form-textarea>
            <b-input-group-append v-if="thismodel.memovalue">
              <b-button
                class="float-right sm"
                variant="outline-success"
                :href="thismodel.memovalue"
              >Goto</b-button>
            </b-input-group-append>

          </b-input-group>

        </div>
      </b-form-group>
      <ActionComponent :showAction="canAction" :model="thismodel" />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IStrDetailValue } from '@/Services/Interfaces';
import { globalUpdateDetailService } from '@/Services/GlobalService';
import { CrudType } from '@/Services/enums';
import BaseSubComponent from './BaseSubComponent.vue';
import ActionComponent from './ActionComponent.vue';

@Component({ components: { BaseSubComponent, ActionComponent } })
export default class UriComponent extends BaseSubComponent {
  constructor() {
    super();
    this.name = 'UrlComponent';


    this.thismodel = <IStrDetailValue>{};
  }

  name: string;

  thismodel: IStrDetailValue;

hasUrlTitel (model: IStrDetailValue)
{
  return model.strvalue &&  model.strvalue.length > 0 && (model.strvalue.indexOf('//') == -1);
}

  onUpdate(model: any) {
    if (this.canUpdate(model)) {
      model.crud = CrudType.updatememovalue;
      globalUpdateDetailService.sendMessage(model);
    }
  }

  data() {
    return {
      thismodel: this.model
    };
  }

  mounted() {
    this.thismodel.memovalue =
      this.thismodel.memovalue == undefined ||
      this.thismodel.memovalue.length == 0
        ? this.thismodel.strvalue
        : this.thismodel.memovalue;
  }
}
</script>

