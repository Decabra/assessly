const Queue = require('bull')
const InvitationService = require('../services/invitationServices')
const logger = require('../config/logger')
const redisConfig = require('../config/redis')
const Strings = require('../config/strings')
const inviteExpiryJob = new Queue('invitation-expiration-queue', { redis: redisConfig })
const invitationExpiration = async (job) => {
    const invite = await InvitationService.getInvitation(job.data._id)
    if (invite.status === 'pending') {
        return InvitationService.expireInvitation(job.data._id)
    }
    return invite
}
inviteExpiryJob.on('completed', (job, result) => {
    const message = `Job ${job.id} completed: Invitation ${result._id} status changed to ${result.status}`
    console.log(message)
    logger.info(message)
})
inviteExpiryJob.on('error', function (error) {
    console.log(error)
    logger.error(error)
})
inviteExpiryJob.client.on('ready', () => {
    const redisHost = inviteExpiryJob.client.stream._host
    console.log(`Invitation job connected to ${redisHost}`.yellow.underline)
    logger.info(Strings.connectedToRedis)
})
inviteExpiryJob?.process(invitationExpiration)
module.exports = inviteExpiryJob
