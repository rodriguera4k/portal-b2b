import { UserSchema } from '#database/schema'
import Empresa from '#models/empresa'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { type AccessToken, DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  static accessTokens = DbAccessTokensProvider.forModel(User, { expiresIn: '8 hours' })
  declare currentAccessToken?: AccessToken

  @belongsTo(() => Empresa)
  declare empresa: BelongsTo<typeof Empresa>

  /** Usuário sem empresa é da equipe interna. */
  get interno(): boolean {
    return this.empresaId === null
  }
}
