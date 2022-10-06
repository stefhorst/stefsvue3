<template >
  <div
    style="background-color: ghostwhite; padding: 0.5em"
    v-if="canShow(thismodel)"
  >
    <b-form-group
      :id="'labeltext' + thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      label="Frage"
      style="color: darkblue"
      :label-for="'text' + thismodel.id.toString()"
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >
      <b-input-group>
        <b-input-group-prepend v-if="showAction(thismodel)">
          <b-button
            size="sm"
            @click="canAction = !canAction"
            variant="transparent outline"
          >
            <b-img-lazy :src="loadActionImage()"></b-img-lazy>
          </b-button>
        </b-input-group-prepend>
        <b-form-input
          v-if="canEdit(thismodel)"
          :ref="'ref' + thismodel.id.toString()"
          :id="'text' + thismodel.id.toString()"
          type="text"
          v-model="thismodel.strvalue"
          @change="onUpdate(thismodel)"
        ></b-form-input>

        <b-input-group-append v-if="canEdit(thismodel)">
          <b-button
            class="float-right sm"
            variant="outline-info rounded"
            v-b-toggle="'collaps-' + thismodel.id.toString()"
            >&vArr;</b-button
          >
        </b-input-group-append>
        <div v-if="!canEditMemo(thismodel)">
          <v-row>
            <v-col cols="8">
              <span v-html="thismodel.strvalue"></span>
            </v-col>
            <v-col>
              <b-button
                class="float-right sm"
                variant="outline-info rounded"
                v-b-toggle="'collaps-' + thismodel.id.toString()"
                >&vArr;</b-button
              >
            </v-col>
          </v-row>
        </div>
      </b-input-group>
    </b-form-group>
    <b-collapse
      :visible="thismodel.crud != 'noedit'"
      aria-expanded
      :id="'collaps-' + thismodel.id.toString()"
    >
      <b-form-group
        :id="'labelmemo' + thismodel.id"
        :label-cols-sm="labelcols"
        :label-cols-lg="labelcols"
        style="color: darkgreen"
        label="Antwort"
        :label-for="'memo' + thismodel.id"
        :title="thismodel.tooltip"
      >
        <b-input-group>
          <b-input-group-prepend v-if="showAction(thismodel)">
            <b-button
              size="sm"
              @click="canAction = !canAction"
              variant="transparent outline"
            >
              <b-img-lazy :src="loadActionImage()"></b-img-lazy>
            </b-button>
          </b-input-group-prepend>
          <b-form-textarea
            v-if="canEditMemo(thismodel)"
            :ref="'ref' + thismodel.id.toString()"
            :id="'memo' + thismodel.id"
            :rows="textarearows"
            max-rows="8"
            v-model="thismodel.memovalue"
            @change="onUpdate(thismodel)"
          ></b-form-textarea>
          <div style="width: 100%" v-if="!canEditMemo(thismodel)">
            <span v-html="thismodel.memovalue"></span>
          </div>
        </b-input-group>
      </b-form-group>
    </b-collapse>
    <ActionComponent
      @labelsize="setlabelsize"
      :showAction="canAction"
      :model="thismodel"
    />
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import { IStrDetailValue } from "@/Services/Interfaces";
import { InfoType, CrudType } from "@/Services/enums";
import { globalUpdateDetailService } from "@/Services/GlobalService";
import BaseSubComponent from "./BaseSubComponent.vue";
import ActionComponent from "./ActionComponent.vue";

@Component({ components: { ActionComponent, BaseSubComponent } })
export default class AskaQuestionComponent extends BaseSubComponent {
  labelcols: number;
  textarearows: number;
  thisshowLabel: boolean;
  thismodel: IStrDetailValue;

  constructor() {
    super();
    this.name = "AskaQuestionComponent";
    this.labelcols = 2;
    this.textarearows = 2;
    this.thisshowLabel = true;
    this.thismodel = <IStrDetailValue>{};
  }

  name: string;

  @Prop()
  showLabel: boolean | undefined;

  setlabelsize(rowcols: any): void {
    if (!rowcols) return;
    this.labelcols = rowcols.cols;
    if (rowcols.rows) {
      this.textarearows = this.textarearows * rowcols.rows;
    }
  }

  onUpdate(model: any) {
    if (this.canUpdate(model)) {
      {
        this.thismodel.crud = CrudType.updatememovalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    }
  }

  data() {
    return {
      thismodel: this.model,
      labelcols: 2,
    };
  }

  computed() {}
}
</script>

