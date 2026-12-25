# Portal B2B

Portal de pedidos entre empresas. Cada cliente entra com o seu acesso, vê o catálogo com o preço dele, faz o pedido e acompanha o andamento. A equipe interna aprova, envia e conclui os pedidos.

![Catálogo com carrinho](docs/catalogo.jpg)

Todas as empresas, pessoas e produtos são fictícios.

## O que faz

- **Preço por cliente:** desconto geral da empresa ou preço negociado por produto.
- **Desconto por quantidade:** 3% a partir de 10 unidades e 5% a partir de 50, menos em preço negociado.
- **Total calculado na API:** o valor enviado pelo navegador é ignorado.
- **Estoque seguro:** dois pedidos simultâneos não vendem a mesma unidade, e cancelar devolve o estoque.
- **Acesso separado:** o cliente só vê os pedidos da própria empresa.
- **Andamento controlado:** pendente, aprovado, enviado e entregue, sem pular etapas.

## Tecnologias

| Parte | Tecnologias |
| --- | --- |
| API | AdonisJS 7, TypeScript, Lucid ORM, PostgreSQL, VineJS |
| Interface | Angular 21 (signals, componentes standalone, formulários reativos), RxJS |
| Testes | Japa na API, Vitest na interface |

## Como rodar

Precisa do Node.js 24 ou mais novo e do Docker, usado só para o PostgreSQL. Sem Docker, use um PostgreSQL próprio e ajuste o `api/.env`.

```bash
docker compose up -d

cd api
npm install
cp .env.example .env
node ace generate:key
node ace migration:run
node ace db:seed
npm run dev
```

Em outro terminal:

```bash
cd web
npm install
npm start
```

Abra http://localhost:4200 e entre com um dos acessos de demonstração:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Cliente com 10% de desconto | cliente@exemplo.com | cliente123 |
| Cliente com preço negociado | padaria@exemplo.com | cliente123 |
| Equipe interna | equipe@exemplo.com | equipe123 |

## API

Todas as rotas, menos o login, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/login` | Devolve o token, válido por 8 horas |
| POST | `/api/logout` | Invalida o token |
| GET | `/api/produtos` | Catálogo com `busca`, `categoria` e `pagina` |
| GET | `/api/categorias` | Categorias com produtos ativos |
| GET, POST | `/api/pedidos` | Lista e cria pedidos |
| PATCH | `/api/pedidos/:id/status` | Muda o andamento do pedido |

## Decisões

- Dinheiro é guardado em centavos, como número inteiro, para não haver erro de arredondamento.
- A regra de preço fica só na API: o catálogo já recebe o valor de cada faixa, e a tela apenas escolhe.
- O item do pedido guarda uma cópia do preço: mudar a tabela não altera pedidos antigos.
- Na criação do pedido, os produtos são travados com `SELECT ... FOR UPDATE`, sempre na mesma ordem.

## Testes

Os testes da API usam o banco `portal_b2b_test`, que é apagado a cada execução.

```bash
cd api && npm test
cd ../web && npm test -- --watch=false
```

## Limitações

Não há limite de tentativas de login, recuperação de senha nem tela para cadastrar produtos e empresas.

## Licença

[MIT](LICENSE)
