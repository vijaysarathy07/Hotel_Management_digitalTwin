const queriesService = require('./queries.service');
const { emitQuerySubmitted, emitQueryStatusUpdated } = require('../../socket/socket');

async function submitQuery(req, res, next) {
  try {
    const { room_id, guest_id, type, description } = req.body;
    const query = await queriesService.submitQuery(room_id, guest_id, type, description);
    emitQuerySubmitted(query);
    res.status(201).json(query);
  } catch (err) {
    next(err);
  }
}

async function getQueriesByRoom(req, res, next) {
  try {
    const queries = await queriesService.getQueriesByRoom(req.params.roomId);
    res.json(queries);
  } catch (err) {
    next(err);
  }
}

async function getOpenQueries(req, res, next) {
  try {
    const queries = await queriesService.getAllOpenQueries();
    res.json(queries);
  } catch (err) {
    next(err);
  }
}

async function updateQueryStatus(req, res, next) {
  try {
    const { status, assigned_to } = req.body;
    const query = await queriesService.updateQueryStatus(req.params.id, status, assigned_to);
    emitQueryStatusUpdated(query);
    res.json(query);
  } catch (err) {
    next(err);
  }
}

module.exports = { submitQuery, getQueriesByRoom, getOpenQueries, updateQueryStatus };
