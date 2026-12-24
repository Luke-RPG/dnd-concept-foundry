import type { ActorData, ItemData } from "../data/contracts.js";
import type { ActorDerived } from "../engine/stats.js";

/** Recorte público V14.371. Não substitui a tipagem completa nem o aceite no Foundry. */
type WorldItem = { name: string; id: string; system: { category: string; grants?: string; refData?: { key?: string } } };
declare global {
  interface ConceptDocument {
    id: string; name: string; img: string; type: string; isOwner: boolean;
    toObject(): Record<string, unknown>; delete(options?: Record<string, unknown>): Promise<unknown>;
    update(data: Record<string, unknown>, options?: Record<string, unknown>): Promise<unknown>;
    sheet: foundry.applications.api.ApplicationV2 | null;
  }
  interface ConceptItemDocument extends ConceptDocument { system: ItemData & { toObject(): ItemData } }
  interface ConceptActorDocument extends ConceptDocument {
    isToken?: boolean;
    system: ActorData & { toObject(): ActorData; derived: ActorDerived; traits: import("../engine/traits/collect.js").TraitSummary; armor: import("../engine/armor/penalties.js").ArmorEffects; bookEffects: readonly import("../engine/situations/catalog.js").BookEffect[]; activeSituations: ReadonlySet<string>; itemEffects: readonly import("../engine/effects/item-effects.js").SourcedEffect[]; spellFx: readonly import("../engine/spells/spell-fx.js").AppliedFx[] };
    items: { contents: ConceptItemDocument[]; get(id: string): ConceptItemDocument | undefined };
    effects: { contents: { id: string; name: string; disabled: boolean }[] };
  }
  namespace foundry {
    namespace abstract {
      abstract class TypeDataModel {
        static defineSchema(): object;
        static validateJoint(data: unknown): void;
        static migrateData(source: Record<string, unknown>): Record<string, unknown>;
        prepareDerivedData(): void;
        toObject(): Record<string, unknown>;
      }
    }
    namespace data.fields {
      interface FieldOptions {
        required?: boolean; nullable?: boolean; blank?: boolean; integer?: boolean;
        initial?: unknown; choices?: readonly (string | number)[]; min?: number;
        validate?: ((value: never) => boolean); validationError?: string;
      }
      class DataField { constructor(options?: FieldOptions) }
      class NumberField extends DataField {}
      class StringField extends DataField {}
      class BooleanField extends DataField {}
      class SchemaField extends DataField { constructor(schema: Record<string, DataField>, options?: FieldOptions) }
      class ArrayField extends DataField { constructor(element: DataField, options?: FieldOptions) }
    }
    namespace utils {
      function randomID(length?: number): string;
      function getProperty(object: object, path: string): unknown;
      function setProperty(object: object, path: string, value: unknown): boolean;
      function flattenObject(object: object): Record<string, unknown>;
      function diffObject(original: object, other: object): Record<string, unknown>;
      function expandObject(object: object): Record<string, unknown>;
      function escapeHTML(text: string): string;
    }
    namespace applications.api {
      interface AppOptions {
        classes?: string[]; tag?: string; position?: { width?: number; height?: number | "auto" };
        viewPermission?: number;
        window?: { resizable?: boolean; icon?: string; title?: string; frame?: boolean; positioned?: boolean }; form?: { submitOnChange?: boolean; closeOnSubmit?: boolean };
        actions?: Record<string, (this: never, event: PointerEvent, target: HTMLElement) => void | Promise<void>>;
      }
      interface TabsConfig { initial: string; tabs: { id: string; label: string }[] }
      interface FormDataExtended { object: Record<string, unknown> }
      class ApplicationV2 {
        static DEFAULT_OPTIONS: AppOptions;
        static TABS: Record<string, TabsConfig>;
        element: HTMLElement;
        id: string;
        get title(): string;
        render(options?: { force?: boolean }): Promise<unknown>;
        close(options?: Record<string, unknown>): Promise<this>;
        changeTab(tab: string, group: string, options?: Record<string, unknown>): void;
        protected _prepareContext(options: Record<string, unknown>): Promise<Record<string, unknown>>;
        protected _onRender(context: Record<string, unknown>, options: Record<string, unknown>): Promise<void>;
        protected _renderHTML(context: Record<string, unknown>, options: Record<string, unknown>): Promise<HTMLElement>;
        protected _replaceHTML(result: HTMLElement, content: HTMLElement, options: Record<string, unknown>): void;
        protected _onClickAction(event: PointerEvent, target: HTMLElement): void;
      }
      class DocumentSheetV2<T extends ConceptDocument = ConceptDocument> extends ApplicationV2 {
        document: T; isEditable: boolean;
        submit(): Promise<void>;
        protected _processFormData(event: SubmitEvent | null, form: HTMLFormElement, data: FormDataExtended): Record<string, unknown>;
        protected _processSubmitData(event: SubmitEvent, form: HTMLFormElement, data: Record<string, unknown>, options?: Record<string, unknown>): Promise<unknown>;
      }
      function HandlebarsApplicationMixin<T extends typeof ApplicationV2>(base: T): T & {
        PARTS: Record<string, { template: string; scrollable?: string[] }>;
      };
      class DialogV2 {
        static wait(options: { window: { title: string }; content: string; classes?: string[]; position?: { width: number }; modal?: boolean; rejectClose?: boolean;
          buttons: { action: string; label: string; default?: boolean }[]; render?: (event: Event, dialog: { element: HTMLElement }) => void }): Promise<string | null>;
        static confirm(options: { window?: { title: string }; content: string; modal?: boolean; rejectClose?: boolean }): Promise<boolean>;
        static input(options: { window: { title: string }; content: string; classes?: string[]; position?: { width: number };
          modal?: boolean; rejectClose?: boolean; ok?: { label: string }; render?: (event: Event, dialog: { element: HTMLElement }) => void }): Promise<Record<string, unknown> | null>;
      }
    }
    namespace applications.sidebar {
      class Sidebar { static TABS: Record<string, object> }
      class AbstractSidebarTab extends api.ApplicationV2 { static tabName: string }
    }
    namespace applications.sheets {
      class ActorSheetV2 extends api.DocumentSheetV2<ConceptActorDocument> { actor: ConceptActorDocument }
      class ItemSheetV2 extends api.DocumentSheetV2<ConceptItemDocument> { item: ConceptItemDocument }
    }
    namespace applications.apps {
      class FilePicker {
        static implementation: new (options: { type: "image"; current: string; document: ConceptDocument;
          callback: (path: string) => void }) => { browse(): Promise<unknown> };
      }
      class DocumentSheetConfig {
        static registerSheet(documentClass: unknown, scope: string, sheet: unknown,
          options: { types: string[]; makeDefault: boolean; label: string }): void;
      }
    }
    namespace applications.ux {
      class TextEditor { static implementation: { enrichHTML(html: string, options?: { secrets?: boolean }): Promise<string> } }
    }
    namespace applications.handlebars {
      function renderTemplate(path: string, context: Record<string, unknown>): Promise<string>;
    }
    namespace dice {
      class Roll {
        constructor(formula: string, data: Record<string, number>);
        total: number | undefined;
        dice: { faces: number; results: { result: number; active?: boolean; discarded?: boolean }[] }[];
        evaluate(options?: { allowInteractive?: boolean }): Promise<Roll>;
        render(): Promise<string>;
        toMessage(data: Record<string, unknown>, options: { messageMode: "public" | "gm" | "blind" | "self" }): Promise<unknown>;
      }
    }
    namespace documents {
      class ChatMessage { static getSpeaker(options: { actor: ConceptActorDocument }): Record<string, unknown> }
    }
  }
  const Hooks: { once(event: "init" | "ready", callback: () => void): number;
    on(event: string, callback: (...args: unknown[]) => void): number; off(event: string, id: number): void; callAll(event: string, ...args: unknown[]): boolean };
  const CONFIG: {
    Actor: { dataModels: Record<string, typeof foundry.abstract.TypeDataModel>; documentClass: unknown };
    statusEffects: unknown;
    Item: { dataModels: Record<string, typeof foundry.abstract.TypeDataModel> };
  };
  const Actor: unknown;
  const Item: unknown;
  const CONST: { DOCUMENT_OWNERSHIP_LEVELS: { OBSERVER: number } };
  const game: {
    i18n: { localize(key: string): string; format(key: string, data: Record<string, unknown>): string };
    user: { id: string; isGM: boolean };
    items: WorldItem[] & { filter(fn: (i: WorldItem) => boolean): WorldItem[]; find(fn: (i: WorldItem) => boolean): WorldItem | undefined; get(id: string): WorldItem | undefined };
    users: { contents: { id: string; isGM: boolean }[]; activeGM?: { id: string } | null };
    settings: { get(scope: string, key: string): unknown; set(scope: string, key: string, value: unknown): Promise<unknown>; register(scope: string, key: string, data: Record<string, unknown>): void };
    actors: { contents: unknown[] };
    scenes: { contents: unknown[] };
    paused: boolean;
    combat?: { started: boolean } | null;
    folders: { contents: unknown[] };
  };
  const ui: { notifications: { error(message: string): void; warn(message: string): void; info(message: string): void } };
  const canvas: { scene?: { name?: string; tokens?: { contents: unknown[]; get(id: string): unknown } } } | undefined;
}
