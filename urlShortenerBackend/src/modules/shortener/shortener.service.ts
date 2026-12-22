import type { FastifyReply, FastifyRequest } from "fastify";
import { nanoid } from "nanoid";


export async function shortenerCreateurl (
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { url, customCode } = request.body as { url: string, customCode?: string };

  if(customCode) {
    const RESERVED_CODES = ['ping', 'docs', 'shorten', 'stats']

    if(customCode && RESERVED_CODES.includes(customCode.toLowerCase())) {
      return reply.badRequest('该短码为系统保留字, 请更换一个')
    }

    const existing = await request.server.prisma.shortUrl.findUnique({
      where: { code: customCode },
    })

    if(existing) {
      return reply.conflict('该自定义短码已占有, 请更换一个');
    }
  }
    const code = customCode ?? nanoid(6)
    try {
      await request.server.prisma.shortUrl.create({
        data: {
          code,
          longUrl: url,   // 修改为数据库中定义的longUrl字段
        }
      })
    } catch (err: any) {
      if(err.code === 'P2002'){
        return reply.conflict('短码已被占用, 请重试')
      }
      throw err
    }

    return reply.code(201).send({
      code,
      shortUrl:  `${process.env.BASE_URL}/${code}`,
    })
}

// Star   --> ClickLog
export async function shortenRedirctUrl(
  request: FastifyRequest,
  reply: FastifyReply
){
  // 获取Ip renferer userAgent
  const { code } = request.params as { code: string }

  const record = await request.server.prisma.shortUrl.findUnique({
    where: { code },
  })

  if(!record) {
    return reply.notFound('该短链接不存在或已失效')
  }

  request.server.prisma.shortUrl.update({
    where: { id: record.id },
    data: { clicks: { increment: 1 } },
  })
  .catch((err: unknown) => request.log.error(err))

  request.server.prisma.clickLog.create({
    data: {
      shortUrlId: record.id,
      referer: request.headers.referer ?? null,
      userAgent: request.headers["user-agent"] ?? null,
      ip: request.ip ?? null
    }
  }).catch((err: unknown) => request.log.error(err))

  return reply.redirect(record.longUrl, 302)
}

export async function shortengetStats(
  request: FastifyRequest,
  reply: FastifyReply
) {
  // 返回ClickLog 部分内容
  const { code } = request.params as { code: string }

  const record = await request.server.prisma.shortUrl.findUnique({
    where: { code }
  })

  if(!record) {
    return reply.notFound('该短链接不存在或已失效')
  }

  const { longUrl, clicks, createdAt } = record

  // 查询 
  const urlLogList = await request.server.prisma.clickLog.findMany({
    where: { shortUrlId: record.id },
    select: {
      referer: true,
      userAgent: true,
      ip: true,
      createdAt: true
    },

    orderBy: { createdAt: 'desc' },

    take: 50
  })

  return reply.code(200).send({ code, longUrl, clicks, createdAt, logs: urlLogList })
}

export async function shortenHealth(
  request: FastifyRequest,
  reply: FastifyReply
) {
  return { message: 'pong' }
}

export async function shortenGetList(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const recordList = await request.server.prisma.shortUrl.findMany({
    select: {
      code: true,
      longUrl: true,
      clicks: true,
      createdAt: true
    }
  })

  return reply.code(200).send({ list: recordList })
}