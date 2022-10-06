
<template>
  <div>
    <b-form-group
      :id="'labelpicture'+ thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      style="color:  darkblue; "
      :label="''"
      :label-for="'picture'+ thismodel.id.toString()"
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >
      <b-input-group>
        <b-input-group-prepend v-if="showAction(thismodel)">
          <b-button size="sm" @click="canAction = !canAction" variant="transparent">
            <b-img-lazy :src="loadActionImage()"></b-img-lazy>
          </b-button>
        </b-input-group-prepend>
        <b-form-group>
          <v-carousel
            :cycle="IsMultiPictures()"
            :ref="'ref' + thismodel.id.toString()"
            :prev-icon="false"
            :next-icon="false"
            height="200"
            hide-delimiters
            light
          >
            <v-carousel-item
              v-on:click="doDiashow()"
              v-for="item in thismedias()"
              :key="item.link"
              reverse-transition="fade"
              transition="fade"
            >
              <v-img :alt="item.name" :src="getPicture(item)" contain center height="200"></v-img>
            </v-carousel-item>
          </v-carousel>
        </b-form-group>
      </b-input-group>
    </b-form-group>
    <ActionComponent
      :medias="thismedias()"
      v-bind:key="'action' + thismodel.id.toString()"
      :showAction="canAction"
      :model="thismodel"
    />
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import { IStrDetailValue, IMedia, IMediaDynamic } from "@/Services/Interfaces";
import {
  globalUpdateMediaService,
  globalUpdateDetailService
} from "@/Services/GlobalService";
import BaseSubComponent from "./BaseSubComponent.vue";
import ActionComponent from "./ActionComponent.vue";
import router from "@/router";

@Component({ components: { BaseSubComponent, ActionComponent } })
export default class PictureComponent extends BaseSubComponent {


  constructor() {
    super();
    this.name = "PictureComponent";
    this.thismodel = <IStrDetailValue>{};

  }

  name: string;
  // model ist in bassubcomponent
  @Prop()
  medias: IMedia[]|undefined;

  thismodel: IStrDetailValue;

  IsMultiPictures(): boolean {
   return this.thismedias().length > 1;
  }




  linkadd : IMediaDynamic | undefined;


    getPicture(item: IMedia): string {
    try
    {
      return item.link + (this.linkadd != undefined && this.linkadd.id == item.id && this.linkadd.query != undefined ? this.linkadd.query : "");
    } catch (e)
    {
      return item.link;
    }
  }

  doDiashow(): void {
    router.push('/gallery/'+ this.thismodel.base_id );
    //var url =      "//stefhorst.de/Diashow.html?imageurl=../images/jpg/" +     this.thismodel.base_id;
    // window.open(url, "diashow");
  }

  onUpdate(model: any) {
    if (this.canUpdate(model)) {
      {
        globalUpdateDetailService.sendMessage(model);
      }
    }
  }

  data() {
    return {
      thismodel: this.model,
      linkadd:  undefined,
      canAction: false
    };
  }

  thismedias(): IMedia[] {
    if (!this.medias) return [];
    return this.medias.filter(t => t.typ && t.typ.toLowerCase() == "picture");
  }
  created() {
    globalUpdateMediaService.getMessage().subscribe(t => {
        var add = t.media as  IMediaDynamic ;
        add.query = "?" + new Date().getMilliseconds().toString();
        this.linkadd = add;

    });
  }
  mounted() {}
  computed() {
    // this.model.memovalue =      "http://stefhorst.de/images/gifs/210/62316_WP_20181026_005.gif";
  }
}
</script>

