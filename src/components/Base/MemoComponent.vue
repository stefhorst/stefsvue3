<template >
  <div>
    <div v-if="canShow(thismodel)">
      <b-form-group
        :id="'labelmemo' + thismodel.id"
        :label-cols-sm="labelcols"
        :label-cols-lg="labelcols"
        style="color: darkblue; "
        :label="thisshowLabel ? (canShowLabel(thismodel) ? getLabelText(thismodel) : '') : ' '"
        :label-for="'memo' + thismodel.id"
        :title="thismodel.tooltip"
      >
        <b-input-group>
          <b-input-group-prepend v-if="showAction(thismodel)">
            <b-button size="sm" @click="canAction = !canAction" variant="transparent">
              <b-img-lazy :src="loadActionImage()"></b-img-lazy>
            </b-button>
          </b-input-group-prepend>
            <b-form-textarea v-if="canEditMemo(thismodel)"
              :ref="'ref' + thismodel.id.toString()"
              :id="'memo' + thismodel.id"
              :rows="textarearows"
              size="sm"
              max-rows="8"
              v-model="thismodel.memovalue"
              @change="onUpdate(thismodel)"
            ></b-form-textarea>
          <div style="background-color: ghostwhite; width: 100%" v-if="!canEditMemo(thismodel)">
            <span  v-html="thismodel.memovalue"></span>
          </div>
        </b-input-group>
      </b-form-group>

      <ActionComponent @labelsize="setlabelsize" :showAction="canAction" :model="thismodel" />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IStrDetailValue } from '@/Services/Interfaces';
import { InfoType, CrudType } from '@/Services/enums';
import { globalUpdateDetailService } from '@/Services/GlobalService';
import BaseSubComponent from './BaseSubComponent.vue';
import ActionComponent from './ActionComponent.vue';

@Component({ components: { ActionComponent, BaseSubComponent } })
export default class MemoComponent extends BaseSubComponent {
  labelcols: number;
  textarearows: number;
  thisshowLabel: boolean;
  thismodel: IStrDetailValue;

  constructor() {
    super();
    this.name = 'MemoComponent';
    this.labelcols = 2;
    this.textarearows = 2;
    this.thisshowLabel = true;
    this.thismodel = <IStrDetailValue>{};
  }

  name: string;

  @Prop()
  showLabel: boolean|undefined;


  setlabelsize(rowcols: any) : void
  {
    if (!rowcols) return;
    this.labelcols = rowcols.cols;
    if (rowcols.rows)
    {
      this.textarearows = this.textarearows * rowcols.rows;
    }
  }


  onUpdate(model: any) {
    if (this.canUpdate(model)) {
      {
        this.thismodel.crud = CrudType.updatememovalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    }
  }

  data() {
    return {
      thismodel: this.model,
      labelcols: 2,
      thisshowLabel: ( this.showLabel ? this.showLabel : true)
    };
  }

  computed() {}
}
</script>

