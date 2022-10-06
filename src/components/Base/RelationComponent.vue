<template >
  <div v-if="canShow(thismodel)">
    <b-form-group
      :id="'labeltext' + thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      :label="getLabelText(thismodel)"
      style="color: darkblue; "
      :label-for="'text' + thismodel.id.toString()"
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >
      <b-input-group>
        <b-input-group-prepend v-if="showAction(thismodel)">
          <b-button size="sm" @click="canAction = !canAction" variant="transparent">
            <b-img-lazy :src="loadActionImage()"></b-img-lazy>
          </b-button>
        </b-input-group-prepend>
        <b-form-input
          :id="'text' + thismodel.id.toString()"
          type="text"
          class="font-weight-bold pt-0 center"
          plaintext
          v-model="thismodel.relations.length"
        ></b-form-input>
        <b-input-group-append>
          <b-button class="float-right sm" v-if="hasPictures()" variant="outline-info" @click="startGallery">Gallery</b-button>
          <b-button class="float-right sm" variant="outline-info" :disabled="!canNew(thismodel)"  @click="newRelation">Neu...</b-button>
          <DeleteButton class="float-right sm" v-if="canDelete(thismodel)"  :functionName="'deletevalue'"  :model="thismodel"></DeleteButton>
          <b-button
            class="float-right sm"
            variant="outline-success"
            v-b-toggle="'collapsrel-'+ thismodel.id.toString()"
          >&vArr;</b-button>
        </b-input-group-append>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
    <div>
      <b-collapse aria-expanded :id="'collapsrel-'+thismodel.id.toString()">
        <v-container fluid>
          <b-form-group
            :id="'labeltext2' + thismodel.id.toString()"
            label-cols-sm="2"
            label-cols-lg="2"
            label
            style="color: darkblue; "
          >
            <b-input-group>
              <v-btn
                block
                rounded
                @click="edit(field.child_base_id)"
                v-for="field in thismodel.relations"
                :key="field.base_id"
              >

                <v-row>
                  <v-col cols="6" style="text-align: left;">{{getLabel(field)}}</v-col>
                  <v-col>
                    <v-img
                      aspect-ratio="1.7"
                      max-width="40"
                      contain
                      left
                      v-if="field.gif && field.gif.length > 0"
                      :src="field.gif"
                    ></v-img>
                  </v-col>
                </v-row>
              </v-btn>
            </b-input-group>
          </b-form-group>
        </v-container>
      </b-collapse>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import { IStrDetailValue, IRelationBaseValue } from "@/Services/Interfaces";
import { globalUpdateDetailService } from "@/Services/GlobalService";
import { InfoType, CrudType } from "@/Services/enums";
import ActionComponent from "./ActionComponent.vue";
import BaseSubComponent from "./BaseSubComponent.vue";
import MemoComponent from "./MemoComponent.vue";
import router from "@/router";
import DeleteButton from "../Controls/DeleteButton.vue";


@Component({ components: { ActionComponent, BaseSubComponent, MemoComponent, DeleteButton } })
export default class RelationComponent extends BaseSubComponent {
  constructor() {
    super();
    this.name = "RelationComponent";
    this.canAction = false;
  }

  hasPictures() :  boolean
  {
    return this.thismodel.fieldname.toLowerCase() == "bilder";
  }


getLabel(fld: IRelationBaseValue ) : string
{
   return fld.child_base_identifier;
}

startGallery(): void
{
    router.push("/gallery/" + this.thismodel.base_id);
}

  edit(e: number): void {
    router.push("/dyn/" + e + "/update/" + this.thismodel.fieldname);
  }
  thismodel: IStrDetailValue = <IStrDetailValue>{};

  canNew(thismodel: IStrDetailValue) : boolean
  {
    return ( thismodel && thismodel.id > 1);
  }


  canDelete(thismodel: IStrDetailValue) : boolean
  {
    return ( thismodel !=  undefined) && ( !thismodel.relations || thismodel.relations.length == 0 );
  }



  newRelation(): void {
    router.push(
      "/dynchild/-1/create/" +
        this.thismodel.fieldname +
        "/" +
        this.thismodel.id
    );
  }



  onUpdate(model: any) {
    if (this.canUpdate(model)) {
      model.crud = CrudType.updatestrvalue;
      globalUpdateDetailService.sendMessage(model);
    }
  }

  public data() {
    return {
      thismodel: this.model,
      canAction: false
    };
  }

  computed() {}
}
</script>

