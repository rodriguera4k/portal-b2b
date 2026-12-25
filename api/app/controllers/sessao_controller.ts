import User from '#models/user'
import { loginValidator } from '#validators/portal'
import type { HttpContext } from '@adonisjs/core/http'

export default class SessaoController {
  async store({ request }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const user = await User.verifyCredentials(email, password)
    const token = await User.accessTokens.create(user)
    await user.load('empresa')

    return {
      token: token.value!.release(),
      usuario: { nome: user.nome, empresa: user.empresa?.nome ?? null, interno: user.interno },
    }
  }

  async destroy({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    await User.accessTokens.delete(user, user.currentAccessToken!.identifier)
    return response.noContent()
  }
}
