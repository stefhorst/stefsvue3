import { CrudType } from 'src/Services/enums';
import { IStrDetailValue } from 'src/Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';

export default class BaseSubComponentService {

  loadActionImage(): string {
    try {
      return new URL('../../assets/gifs/advance.png', import.meta.url).href;
    } catch (e) {
      return '';
    }
  }

  hasAction(data: IStrDetailValue, modus: string) {
    if (
      modus.toLowerCase() == 'noedit' &&
      data.valuetyp &&
      data.valuetyp.toLowerCase() === 'feed'
    )
      return false;
    if (
      modus.toLowerCase() == 'noedit' &&
      data.typname &&
      data.typname.toLowerCase() === 'links'
    )
      return false;
    return true;
  }

  getLabelMemo(model: IStrDetailValue): string {
    if (model.valuetyp == 'questionanswer') {
      return 'Antwwort';
    } else if (model.valuetyp.toLowerCase() === 'link') {
      return 'Link';
    }
    return 'Text';
  }

  isReadonly(model: IStrDetailValue): boolean {
    return model != undefined && model.visibility != undefined && model.visibility.toLowerCase() == "readonly";
  }


  getLabelText(model: IStrDetailValue): string {
    return model ? model.fieldlabel ??  model.fieldname : '';
  }

  canShowLabel(field: IStrDetailValue): boolean {
    if (field == undefined) return false;
    if (field.visibility == undefined) return true;

    if (
      field.visibility.toLowerCase().indexOf('hiddenlabel') > -1 &&
      field.crud.toLowerCase() === 'noedit'
    )
      return false;

    return true;
  }

  /**Kann angezeigt werden */
  canShow(field: IStrDetailValue): boolean {
    if (field == undefined) return false;
    if (field.visibility == undefined) return true;

    if (field.visibility.toLowerCase() === 'hidden'
    && field.fieldname.toLowerCase() != 'datei'
    ) return false;

    if (
      field.visibility.toLowerCase().indexOf('hidden') > -1 &&
      field.visibility.toLowerCase().indexOf(field.crud.toLowerCase()) > -1
    )
      return false;

    return true;
  }

  canUpdate(field: IStrDetailValue): boolean {
    if (field == undefined || field.crud == undefined) {
      return false;
    }


    return field.crud == CrudType.update || field.crud == CrudType.updatechildbaseid ||
      field.crud == CrudType.updatestrvalue ||
      field.crud == CrudType.updatememovalue
      ? true
      : false;
  }

  isNew(field: IStrDetailValue): boolean {
    if (field == undefined || field.crud == undefined) return false;
    return field.crud === CrudType.create;
  }

  showAction(field: IStrDetailValue): boolean {
    if (field == undefined || field.crud == undefined) return false;
    if (field.valuetyp.toLowerCase() == 'relation') return false;
    if (field.crud == CrudType.create) return false;
    return this.canEdit(field, 'update');
  }

  canShowMemo(field: IStrDetailValue): boolean {
    if ( field && field.valuetyp && field.valuetyp.toLowerCase() == 'secure' ) return false;
    if (
      field.memovalue &&
      field.memovalue.length > 0 &&
      field.memovalue != field.strvalue
    )
      return true;

    return false;
  }

  canEditMemo(field: IStrDetailValue, modus: string): boolean {
    if (modus == 'noedit') return false;
    if ( field &&  field.valuetyp && field.valuetyp.toLowerCase() == 'secure' ) return false;
    if (
      (field.memovalue && field.memovalue.length == 0) ||
      (field.memovalue &&
        field.memovalue.length > 0 &&
        field.memovalue == field.strvalue)
    )
      return false;
    if (modus == 'noedit') return false;
    if ( field.typname &&  field.typname.toLowerCase() == 'whatsup' && this.isHtml(field.memovalue)        ) return false;
    return this.canEdit(field, 'update');
  }

  isHtml(memovalue: string) {
    if (memovalue == undefined) return false;
    return ( memovalue.toLowerCase().indexOf('<html') > -1
    || memovalue.toLowerCase().indexOf('html>') > -1
    || memovalue.toLowerCase().indexOf('<body') > -1
    || (memovalue.toLowerCase().startsWith('<div') && memovalue.toLowerCase().indexOf('/div>') > -1 )
  );
  }

  canEdit(field: IStrDetailValue, modus: string): boolean {

    if (modus == 'noedit') return false;
    if ( field &&  field.valuetyp && field.valuetyp.toLowerCase() == 'secure' && field.strvalue.startsWith("Sicheres Feld") )
    {
      return false;
    }

    if (field == undefined) return false;
    if (field.crud == undefined) return false;

    return field.crud == CrudType.update ||
      field.crud == CrudType.updatestrvalue ||
      field.crud == CrudType.create ||
      field.crud == CrudType.updatememovalue
      ? true
      : false;
  }
}
