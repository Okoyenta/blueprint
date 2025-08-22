import winston from 'winston';
import util from 'util';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp(),
    winston.format.splat(), // This is new
    winston.format.printf(info => {
      const { timestamp, level, message, ...meta } = info;
      const metaString = Object.keys(meta).length ? util.inspect(meta, { depth: null, colors: true }) : '';
      return `${timestamp} ${level}: ${message} ${metaString}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/app.log' })
  ]
});

export default logger;
