import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'sessao.store': { paramsTuple?: []; params?: {} }
    'sessao.destroy': { paramsTuple?: []; params?: {} }
    'produtos.index': { paramsTuple?: []; params?: {} }
    'produtos.categorias': { paramsTuple?: []; params?: {} }
    'pedidos.index': { paramsTuple?: []; params?: {} }
    'pedidos.store': { paramsTuple?: []; params?: {} }
    'pedidos.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'sessao.store': { paramsTuple?: []; params?: {} }
    'sessao.destroy': { paramsTuple?: []; params?: {} }
    'pedidos.store': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'produtos.index': { paramsTuple?: []; params?: {} }
    'produtos.categorias': { paramsTuple?: []; params?: {} }
    'pedidos.index': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'produtos.index': { paramsTuple?: []; params?: {} }
    'produtos.categorias': { paramsTuple?: []; params?: {} }
    'pedidos.index': { paramsTuple?: []; params?: {} }
  }
  PATCH: {
    'pedidos.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}