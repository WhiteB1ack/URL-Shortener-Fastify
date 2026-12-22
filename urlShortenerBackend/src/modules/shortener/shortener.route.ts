import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { CreateShortUrlBodySchema, CreateShortUrlResponseSchema, RedirectParamsSchema, ErrorResponseSchema, CreateUrlStatsResponseSchema, StatsParamsSchema, GetAllUrlStatsResponseSchema } from './shortener.schema.js'
import { shortenerCreateurl, shortenGetList, shortengetStats, shortenHealth, shortenRedirctUrl } from './shortener.service.js'

export const shortenerRoutes: FastifyPluginAsyncTypebox = async (fastify) => {
  // 接口 1: 生成短链接
  fastify.post(
    '/shorten',
    {
      schema: {
        body: CreateShortUrlBodySchema,
        response: {
          201: CreateShortUrlResponseSchema,
          400: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema
        }
      },
    },
    shortenerCreateurl
  )

  // 接口 2: 短链 302 重定向跳转
  fastify.get(
    '/:code',
    {
      schema: {
        params: RedirectParamsSchema,
        response: {
          404: ErrorResponseSchema
        },
      },
    },
    shortenRedirctUrl
  )

  // 接口 3: 查询短链原始URL, 创建时间和累计点击次数
  fastify.get(
    '/stats/:code',
    {
      schema: {
        params: StatsParamsSchema,
        response: {
          200: CreateUrlStatsResponseSchema,
          404: ErrorResponseSchema
        },
      },
    },
    shortengetStats
  )

  // 接口 4: 健康检测 ping
  fastify.get(
    '/ping',
    shortenHealth
  )

  // 接口 5: 获取所有数据
  fastify.get(
    '/stats',
    {
      schema: {
        response: {
          200: GetAllUrlStatsResponseSchema,
          404: ErrorResponseSchema
        }
      }
    },
    shortenGetList
  )
}

















