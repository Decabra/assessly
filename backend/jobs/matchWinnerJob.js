const Queue = require('bull')
const MatchService = require('../services/matchServices')
const logger = require('../config/logger')
const redisConfig = require('../config/redis')
const Strings = require('../config/strings')
const TournamentService = require('../services/tournamentServices')
const matchWinnerJob = new Queue('match-winner-queue', { redis: redisConfig })
const matchWinner = async (job) => {
    const match = job.data.scheduledMatch
    const tournament = job.data.tournament
    const tournamentData = await TournamentService.findTournamentById(tournament._id)
    const matchData = await MatchService.getMatch(match.matchId)
    if (!matchData.winner) {
        return await MatchService.decideWinnerOnTimeEnds(matchData, tournamentData)
    }
    return matchData
}
matchWinnerJob.on('completed', (job, result) => {
    const message = `Job ${job.id} completed: Team ${result?.winner} is winner of the match ${result?._id}`
    console.log(message)
    logger.info(message)
})
matchWinnerJob.on('error', function (error) {
    console.log(error)
    logger.info(error)
})
matchWinnerJob.client.on('ready', () => {
    const redisHost = matchWinnerJob.client.stream._host
    console.log(`Match winner job connected to ${redisHost}`.yellow.underline)
    logger.info(Strings.connectedToRedis)
})
matchWinnerJob?.process(matchWinner)
module.exports = matchWinnerJob
