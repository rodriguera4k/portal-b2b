import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

const Sessao = () => import('#controllers/sessao_controller')
const Produtos = () => import('#controllers/produtos_controller')
const Pedidos = () => import('#controllers/pedidos_controller')

router
  .group(() => {
    router.post('login', [Sessao, 'store'])

    router
      .group(() => {
        router.post('logout', [Sessao, 'destroy'])
        router.get('produtos', [Produtos, 'index'])
        router.get('categorias', [Produtos, 'categorias'])
        router.get('pedidos', [Pedidos, 'index'])
        router.post('pedidos', [Pedidos, 'store'])
        router.patch('pedidos/:id/status', [Pedidos, 'status']).where('id', /^\d{1,9}$/)
      })
      .use(middleware.auth())
  })
  .prefix('/api')
