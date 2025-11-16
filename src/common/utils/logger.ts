import { TransformableInfo } from "logform";
import { WinstonModule } from "nest-winston";
import { transports, format } from 'winston'
import 'winston-daily-rotate-file'

function logFormat({ timestamp, level, message, ...rest }: TransformableInfo) {
  return `${timestamp} ${level}: ${message} ${JSON.stringify(rest)}`
}

function fileFormat({ timestamp, level, message, ...rest }: TransformableInfo) {
  return JSON.stringify({ timestamp, level, message, ...rest })
}

export const logger = WinstonModule.createLogger({
  transports: [
    new transports.DailyRotateFile({
      filename: `logs/%DATE%-error.log`,
      level: 'error',
      format: format.combine(format.timestamp(), format.printf(fileFormat)),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxFiles: '30d'
    }),

    new transports.DailyRotateFile({
      filename: `logs/%DATE%-combined.log`,
      level: 'debug',
      format: format.combine(format.timestamp(), format.printf(fileFormat)),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxFiles: '30d'
    }),

    new transports.Console({
      level: 'debug',
      format: format.combine(
        format.cli(),
        format.splat(),
        format.timestamp(),
        format.printf(logFormat),
      )
    })

  ]
})