const DeathMatch = require('../models/deathMatchModel')
const Match = require('../models/matchModel')
const delayForDeathMatch = 2

exports.postDeathMatch = async (matchId) => {
    const match = await Match.findById(matchId)
    const deathMatchstartTime = match.endTime + delayForDeathMatch * 60000
    const teamIds = match.teams.map((team) => team._id)
    const formattedTeams = teamIds.map((id) => ({
        team: id,
        score: -1
    }))

    const deathMatch = await DeathMatch.create({
        teams: formattedTeams,
        match: match._id,
        startTime: deathMatchstartTime
    }
    )
    return deathMatch
}

exports.getDeathMatches = async (deathMatches) => {
    return await DeathMatch.find({ _id: { $in: deathMatches } })
}
