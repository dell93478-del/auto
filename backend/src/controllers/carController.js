const carService = require('../services/carService');
const { successResponse, errorResponse } = require('../utils/responseHandler');

async function getAllCars(req, res, next) {
  try {
    const cars = await carService.listCars(req.query);
    return successResponse(res, cars, 'Vehicles retrieved');
  } catch (err) {
    next(err);
  }
}

async function getCar(req, res, next) {
  try {
    const car = await carService.getCarById(req.params.id);
    if (!car) return errorResponse(res, 'Vehicle not found', 404);
    return successResponse(res, car, 'Vehicle details retrieved');
  } catch (err) {
    next(err);
  }
}

async function getMeta(req, res, next) {
  try {
    const meta = await carService.listBrandsAndCategories();
    return successResponse(res, meta, 'Showroom metadata retrieved');
  } catch (err) {
    next(err);
  }
}

async function createCar(req, res, next) {
  try {
    const car = await carService.createCar(req.body);
    return successResponse(res, car, 'Vehicle created', 201);
  } catch (err) {
    next(err);
  }
}

async function updateCar(req, res, next) {
  try {
    const car = await carService.updateCar(req.params.id, req.body);
    if (!car) return errorResponse(res, 'Vehicle not found', 404);
    return successResponse(res, car, 'Vehicle updated');
  } catch (err) {
    next(err);
  }
}

async function deleteCar(req, res, next) {
  try {
    const removed = await carService.deleteCar(req.params.id);
    if (!removed) return errorResponse(res, 'Vehicle not found', 404);
    return successResponse(res, removed, 'Vehicle deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllCars, getCar, getMeta, createCar, updateCar, deleteCar };
