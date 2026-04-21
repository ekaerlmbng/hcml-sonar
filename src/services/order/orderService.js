const { Op, where, or, Sequelize } = require("sequelize");
const models = require("../../models");
const pagination = require("../../utils/pagination");
const { sequelize } = require("../../config/database");
const generateCode = require("../../helpers/generateCode");
const moment = require("moment");
const otherDB = require("../../utils/otherDB");

exports.getByUser = async (user, payload) => {
  try {
    return await models.Order.findOne({
      where: {
        created_by: user.user_code,
        status: "open",
      },
      include: [
        {
          model: models.OrderComponent,
          as: "order_components",
          where: {
            del_indicator: {
              [Op.or]: [{ [Op.is]: null }, "sap", "updated"],
            },
          },
          required: false,
          include: {
            model: models.EuMaterial,
            as: "eu_materials",
            include: [
              {
                model: models.EuMaterialImage,
                as: "eu_material_images",
              },
              {
                model: models.EuLocation,
                as: "eu_locations",
              },
            ],
          },
        },
        {
          model: models.OrderCargoManifest,
          as: "order_cargo_manifest",
          include: {
            model: models.OrderCargoManifestItem,
            as: "order_cargo_manifest_items",
          },
        },
      ],
      order: [
        [
          { model: models.OrderComponent, as: "order_components" },
          "reservation_item",
          "ASC",
        ],
      ],
    });
  } catch (error) {
    const err = new Error("Failed to get cart: " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.getOrderByCode = async (order_code) => {
  try {
    return await models.Order.findOne({
      where: {
        order_code,
      },
      include: [
        {
          model: models.OrderComponent,
          as: "order_components",
          required: false,
          include: {
            model: models.EuMaterial,
            as: "eu_materials",
            include: [
              {
                model: models.EuMaterialImage,
                as: "eu_material_images",
              },
              {
                model: models.EuLocation,
                as: "eu_locations",
              },
            ],
          },
        },
        {
          model: models.OrderCargoManifest,
          as: "order_cargo_manifest",
          include: {
            model: models.OrderCargoManifestItem,
            as: "order_cargo_manifest_items",
          },
        },
      ],
      order: [
        [
          { model: models.OrderComponent, as: "order_components" },
          "reservation_item",
          "ASC",
        ],
      ],
    });
  } catch (error) {
    const err = new Error("Failed to get cart: " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.showComponent = async (req) => {
  let order = [];
  let components = [];
  try {
    order = await models.Order.findOne({
      where: {
        order_code: req.body.order_code,
      },
    });

    if (!order || order == null) {
      const err = new Error("Failed to get cart item: order not found");
      err.statusCode = 404;
      throw err;
    }

    components = await models.OrderComponent.findAll({
      where: {
        order_code: req.body.order_code,
        del_indicator: {
          [Op.or]: [{ [Op.is]: null }, "sap", "updated"],
        },
      },
      include: {
        model: models.EuMaterial,
        as: "eu_materials",
        include: [
          {
            model: models.EuMaterialImage,
            as: "eu_material_images",
          },
          {
            model: models.EuPlant,
            as: "eu_plants",
            include: [
              {
                model: models.Plant,
                as: "plants",
              },
            ],
          },
          {
            model: models.EuLocation,
            as: "eu_locations",
            include: [
              {
                model: models.PlantLocation,
                as: "plant_locations",
              },
            ],
          },
        ],
      },
    });
  } catch (error) {
    const err = new Error("Failed to get cart item: " + error.message);
    err.statusCode = 500;
    throw err;
  }

  const response = {
    order_code: order.order_code,
    unloading_point: order.unloading_point,
    items: components,
  };

  return response;
};

exports.deleteComponent = async (req) => {
  const id = req.params.id;
  const transaction = await sequelize.transaction();
  let response = null;
  try {
    const orderComponent = await models.OrderComponent.findOne({
      where: {
        id,
        del_indicator: {
          [Op.or]: [{ [Op.is]: null }, "sap", "updated"],
        },
      },
      include: [
        {
          model: models.Order,
          as: "order",
          include: [
            {
              model: models.OrderComponent,
              as: "order_components",
              where: {
                del_indicator: {
                  [Op.or]: [{ [Op.is]: null }, "sap", "updated"],
                },
              },
              required: false,
            },
            {
              model: models.OrderCargoManifest,
              as: "order_cargo_manifest",
              include: {
                model: models.OrderCargoManifestItem,
                as: "order_cargo_manifest_items",
              },
            },
          ],
        },
        {
          model: models.EuLocation,
          as: "eu_location",
        },
      ],
    });

    if (!orderComponent) {
      const err = new Error("cart item not found or already deleted");
      err.statusCode = 404;
      throw err;
    }

    if (orderComponent.del_indicator == null) {
      const deleted = await models.OrderComponent.destroy({
        where: { id },
        transaction,
        individualHooks: true,
        req,
        models,
      });

      response = deleted;
    } else {
      const [updateOrderComponent, updatedOrderComponent] =
        await models.OrderComponent.update(
          {
            del_indicator: "deleted",
          },
          {
            where: {
              id: id,
            },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

      if (updateOrderComponent === 0 && !updatedOrderComponent) {
        const err = new Error("Failed to update order unloading point");
        err.statusCode = 500;
        throw err;
      }

      response = updatedOrderComponent;
    }

    if (
      orderComponent.order.order_components.length == 1 &&
      orderComponent.order.order_components[0].id == id
    ) {
      const [updatedOrder, orderData] = await models.Order.update(
        {
          unloading_point: null,
        },
        {
          where: {
            id: orderComponent.order.id,
          },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updatedOrder === 0 && !orderData) {
        const err = new Error("Failed to update order unloading point");
        err.statusCode = 500;
        throw err;
      }
    }

    if (
      orderComponent.order.status != "open" &&
      orderComponent.order.status != "draft"
    ) {
      const [updateEuLoc, euLocUpdated] = await models.EuLocation.update(
        {
          soh:
            parseInt(orderComponent.eu_location.soh, 10) +
            orderComponent.quantity,
          soh_pending:
            parseInt(orderComponent.eu_location.soh_pending, 10) -
            orderComponent.quantity,
        },
        {
          where: { id: orderComponent.eu_location.id },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updateEuLoc === 0 && !euLocUpdated) {
        const err = new Error("Failed to update soh eu location");
        err.statusCode = 500;
        throw err;
      }
    }

    const orderCargoManifestItem = await models.OrderCargoManifestItem.findOne({
      where: {
        material_number: orderComponent.material_number,
        location: orderComponent.location,
      },
      include: [
        {
          model: models.OrderCargoManifest,
          as: "order_cargo_manifest",
          required: true,
          where: {
            order_code: orderComponent.order_code,
          },
        },
      ],
    });

    if (orderCargoManifestItem) {
      const deletedCargoItem = await models.OrderCargoManifestItem.destroy({
        where: { id: orderCargoManifestItem.id },
        transaction,
        individualHooks: true,
        req,
        models,
      });
      if (deletedCargoItem === 0) {
        const err = new Error(
          "cargo manifest item not found or already deleted",
        );
        err.statusCode = 404;
        throw err;
      }

      if (
        orderComponent.order.order_cargo_manifest &&
        orderComponent.order.order_cargo_manifest.order_cargo_manifest_items
          .length == 1 &&
        orderComponent.order.order_cargo_manifest.order_cargo_manifest_items[0]
          .id == orderCargoManifestItem.id
      ) {
        const [updatedCargo, cargoManifest] =
          await models.OrderCargoManifest.update(
            {
              from: null,
            },
            {
              where: {
                id: orderComponent.order.order_cargo_manifest.id,
              },
              returning: true,
              transaction,
              individualHooks: true,
              req,
              models,
            },
          );

        if (updatedCargo === 0 && !cargoManifest) {
          const err = new Error(
            "Failed to update cargo manifest unloading point",
          );
          err.statusCode = 500;
          throw err;
        }
      }
    }

    await transaction.commit();
    return response;
  } catch (error) {
    await transaction.rollback();
    const err = new Error(
      "cart item not found or already deleted : " + error.message,
    );
    err.statusCode = 404;
    throw err;
  }
};

exports.updateComponent = async (req) => {
  const transaction = await sequelize.transaction();
  const orderComponent = await models.OrderComponent.findOne({
    where: {
      id: req.params.id,
    },
    include: [
      {
        model: models.Order,
        as: "order",
      },
      {
        model: models.EuLocation,
        as: "eu_location",
        include: [
          {
            model: models.PlantLocation,
            as: "plant_locations",
          },
          {
            model: models.EuMaterial,
            as: "eu_materials",
            include: [
              {
                model: models.EuPlant,
                as: "eu_plants",
              },
            ],
          },
        ],
      },
    ],
  });
  if (orderComponent) {
    try {
      const euLocation = orderComponent.eu_location;

      if (!euLocation) {
        const err = new Error(
          "Eu Location with same unloading point not found",
        );
        err.statusCode = 404;
        throw err;
      }

      if (
        orderComponent.order.status == "open" ||
        orderComponent.order.status == "draft"
      ) {
        if (req.body.quantity > euLocation.soh) {
          const err = new Error("Failed to add item: out of stock");
          err.statusCode = 500;
          throw err;
        }
      } else {
        if (orderComponent.del_indicator == "deleted") {
          if (req.body.quantity > euLocation.soh) {
            const err = new Error("Failed to add item: out of stock");
            err.statusCode = 500;
            throw err;
          }
        } else {
          const diff = orderComponent.quantity - req.body.quantity;

          if (parseInt(euLocation.soh, 10) + diff < 0) {
            const err = new Error("Failed to add item: out of stock");
            err.statusCode = 500;
            throw err;
          }
        }
      }

      const [updated, result] = await models.OrderComponent.update(
        {
          quantity: req.body.quantity,
          activity_number:
            req.body.activity_number ?? orderComponent.activity_number,
          del_indicator:
            orderComponent.del_indicator == "sap" ||
            orderComponent.del_indicator == "deleted"
              ? "updated"
              : orderComponent.del_indicator,
          valuation_type: euLocation.eu_materials.eu_plants[0].valuation_type,
        },
        {
          where: { id: req.params.id },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updated === 0 && !result) {
        const err = new Error("Failed to add order component");
        err.statusCode = 500;
        throw err;
      }

      if (
        orderComponent.order.status != "open" &&
        orderComponent.order.status != "draft"
      ) {
        let newSoh = orderComponent.quantity - req.body.quantity;
        if (orderComponent.del_indicator == "deleted") {
          newSoh = -req.body.quantity;
        }

        const [updateEuLoc, euLocUpdated] = await models.EuLocation.update(
          {
            soh: parseInt(euLocation.soh, 10) + newSoh,
            soh_pending: parseInt(euLocation.soh_pending, 10) - newSoh,
          },
          {
            where: { id: euLocation.id },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

        if (updateEuLoc === 0 && !euLocUpdated) {
          const err = new Error("Failed to update soh eu location");
          err.statusCode = 500;
          throw err;
        }
      }

      if (orderComponent.order.unloading_point == null) {
        const [updateOrder, orderUpdated] = await models.Order.update(
          {
            unloading_point: euLocation.plant_locations.unloading_point,
          },
          {
            where: { id: orderComponent.order.id },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

        if (updateOrder === 0 && !orderUpdated) {
          const err = new Error("Failed to update order unloading point");
          err.statusCode = 500;
          throw err;
        }
      }

      const orderCargoManifest = await models.OrderCargoManifest.findOne({
        where: {
          order_code: orderComponent.order.order_code,
        },
      });

      if (!orderCargoManifest) {
        const err = new Error("Order cargo manifest not found");
        err.statusCode = 404;
        throw err;
      }

      if (orderCargoManifest.from == null) {
        const [updatedCargo, cargo] = await models.OrderCargoManifest.update(
          {
            from: euLocation.plant_locations.unloading_point,
          },
          {
            where: { id: orderCargoManifest.id },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

        if (updatedCargo === 0 && !cargo) {
          const err = new Error("Failed to add order cargo manifest from");
          err.statusCode = 500;
          throw err;
        }
      }

      const orderCargoManifestItem =
        await models.OrderCargoManifestItem.findOne({
          where: {
            material_number: orderComponent.material_number,
            location: orderComponent.location,
          },
          include: [
            {
              model: models.OrderCargoManifest,
              as: "order_cargo_manifest",
              required: true,
              where: {
                order_code: orderComponent.order_code,
              },
            },
          ],
        });

      if (orderCargoManifestItem) {
        const [updatedCargoItem, cargoItem] =
          await models.OrderCargoManifestItem.update(
            {
              quantity: req.body.quantity,
            },
            {
              where: { id: orderCargoManifestItem.id },
              returning: true,
              transaction,
              individualHooks: true,
              req,
              models,
            },
          );

        if (updatedCargoItem === 0 && !cargoItem) {
          const err = new Error("Failed to add order component");
          err.statusCode = 500;
          throw err;
        }
      } else {
        const cargoManifestItem = await models.OrderCargoManifestItem.create(
          {
            cargo_manifest_code: orderCargoManifest.cargo_manifest_code,
            material_number: orderComponent.material_number,
            location: orderComponent.location,
            quantity: req.body.quantity,
            company: "HCML",
            packaging_qty: 1,
            height: 1,
            length: 1,
            width: 1,
            volume: 1,
            weight: 1,
          },
          { transaction, req, models },
        );

        if (!cargoManifestItem) {
          const err = new Error("Failed to add order cargo manifest item");
          err.statusCode = 500;
          throw err;
        }
      }

      await transaction.commit();

      let response = result[0];
      const responseEuMaterial = await models.EuMaterial.findOne({
        where: {
          material_number: response.material_number,
        },
        include: [
          {
            model: models.EuPlant,
            as: "eu_plants",
          },
          {
            model: models.EuLocation,
            as: "eu_locations",
          },
          {
            model: models.EuMaterialImage,
            as: "eu_material_images",
          },
        ],
      });

      if (!responseEuMaterial) {
        const err = new Error("Material not found");
        err.statusCode = 404;
        throw err;
      }

      response.dataValues.eu_materials = responseEuMaterial;

      return response;
    } catch (error) {
      await transaction.rollback();
      const err = new Error("Failed to update cart item: " + error.message);
      err.statusCode = 500;
      throw err;
    }
  } else {
    const err = new Error("cart item not found or already deleted");
    err.statusCode = 404;
    throw err;
  }
};

exports.addComponent = async (req, order) => {
  const transaction = await sequelize.transaction();
  let orderComponents = null;
  try {
    const euMaterial = await models.EuMaterial.findOne({
      where: {
        material_number: req.body.material_number,
      },
      include: [
        {
          model: models.EuPlant,
          as: "eu_plants",
        },
      ],
    });

    if (!euMaterial) {
      const err = new Error("Material not found");
      err.statusCode = 404;
      throw err;
    }

    const euLocation = await models.EuLocation.findOne({
      where: {
        eu_location_code: req.body.eu_location,
        material_number: req.body.material_number,
      },
      include: {
        model: models.PlantLocation,
        as: "plant_locations",
      },
    });

    if (!euLocation) {
      const err = new Error("Eu Location not found");
      err.statusCode = 404;
      throw err;
    }

    if (
      euLocation.plant_locations.unloading_point !== req.body.unloading_point
    ) {
      const err = new Error(
        `Eu Location not in ${req.body.unloading_point} unloading point`,
      );
      err.statusCode = 400;
      throw err;
    }

    let existOrderComponent = null;
    let existOrderCargoManifestItem = null;
    if (order.unloading_point && order.unloading_point != null) {
      if (order.unloading_point != euLocation.plant_locations.unloading_point) {
        const err = new Error("Can't add item from different unloading point");
        err.statusCode = 400;
        throw err;
      }

      existOrderComponent = order.order_components.find(
        (comp) =>
          comp.material_number === req.body.material_number &&
          comp.location === req.body.eu_location,
      );

      existOrderCargoManifestItem =
        order.order_cargo_manifest.order_cargo_manifest_items.find(
          (cargoItem) =>
            cargoItem.material_number === req.body.material_number &&
            cargoItem.location === req.body.eu_location,
        );
    } else if (order.status == "processing") {
      existOrderComponent = order.order_components.find(
        (comp) =>
          comp.material_number === req.body.material_number &&
          comp.location === req.body.eu_location,
      );

      existOrderCargoManifestItem =
        order.order_cargo_manifest.order_cargo_manifest_items.find(
          (cargoItem) =>
            cargoItem.material_number === req.body.material_number &&
            cargoItem.location === req.body.eu_location,
        );
    }

    const quantity =
      req.body.quantity +
      (existOrderComponent ? existOrderComponent.quantity : 0);

    if (order.status == "open" || order.status == "draft") {
      if (quantity > euLocation.soh) {
        const err = new Error("Failed to add item: out of stock");
        err.statusCode = 500;
        throw err;
      }
    } else {
      if (
        existOrderComponent &&
        existOrderComponent.del_indicator == "deleted"
      ) {
        if (quantity > euLocation.soh) {
          const err = new Error("Failed to add item: out of stock");
          err.statusCode = 500;
          throw err;
        }
      } else {
        if (req.body.quantity > euLocation.soh) {
          const err = new Error("Failed to add item: out of stock");
          err.statusCode = 500;
          throw err;
        }
      }
    }

    if (existOrderComponent) {
      [updated, orderComponent] = await models.OrderComponent.update(
        {
          quantity: quantity,
          reservation_number: req.body.reservation_number,
          reservation_item: req.body.reservation_item,
          activity_number: req.body.activity_number,
          valuation_type: euMaterial.eu_plants[0].valuation_type,
          del_indicator:
            existOrderComponent.del_indicator == "sap" ||
            existOrderComponent.del_indicator == "deleted"
              ? "updated"
              : existOrderComponent.del_indicator,
        },
        {
          where: { id: existOrderComponent.id },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updated === 0 && !orderComponent) {
        const err = new Error("Failed to add order component");
        err.statusCode = 500;
        throw err;
      }

      if (order.unloading_point == null) {
        const [updatedOrder, OrderData] = await models.Order.update(
          {
            unloading_point: euLocation.plant_locations.unloading_point,
          },
          {
            where: { id: order.id },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

        if (updatedOrder === 0 && !OrderData) {
          const err = new Error("Failed to add order cargo manifest item");
          err.statusCode = 500;
          throw err;
        }
      }

      if (existOrderCargoManifestItem) {
        const [updatedItem, orderCargoItem] =
          await models.OrderCargoManifestItem.update(
            {
              quantity: quantity,
            },
            {
              where: { id: existOrderCargoManifestItem.id },
              returning: true,
              transaction,
              individualHooks: true,
              req,
              models,
            },
          );

        if (updatedItem === 0 && !orderCargoItem) {
          const err = new Error("Failed to add order cargo manifest item");
          err.statusCode = 500;
          throw err;
        }
      } else {
        if (order.order_cargo_manifest.from == null) {
          const [updatedCargo, cargoManifest] =
            await models.OrderCargoManifest.update(
              {
                from: euLocation.plant_locations.unloading_point,
              },
              {
                where: { order_code: order.order_code },
                returning: true,
                transaction,
                individualHooks: true,
                req,
                models,
              },
            );

          if (updatedCargo === 0 && !cargoManifest) {
            const err = new Error(
              "Failed to update cargo manifest unloading point",
            );
            err.statusCode = 500;
            throw err;
          }
        }

        const cargoManifestItem = await models.OrderCargoManifestItem.create(
          {
            cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
            material_number: euMaterial.material_number,
            location: euLocation.eu_location_code,
            quantity: quantity,
            company: "HCML",
            packaging_qty: 1,
            height: 1,
            length: 1,
            width: 1,
            volume: 1,
            weight: 1,
          },
          { transaction, req, models },
        );

        if (!cargoManifestItem) {
          const err = new Error("Failed to add order cargo manifest item");
          err.statusCode = 500;
          throw err;
        }
      }

      orderComponent = orderComponent[0];
    } else {
      const [updatedOrder, OrderData] = await models.Order.update(
        {
          unloading_point: euLocation.plant_locations.unloading_point,
        },
        {
          where: { id: order.id },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updatedOrder === 0 && !OrderData) {
        const err = new Error("Failed to add order cargo manifest item");
        err.statusCode = 500;
        throw err;
      }

      let number_item = 1;

      const componentExist = await models.OrderComponent.findAll({
        where: {
          order_code: order.order_code,
        },
        order: [["created_at", "ASC"]],
      });
      if (componentExist && componentExist.length > 0) {
        let reservationNumber =
          componentExist[componentExist.length - 1].order_component_code.split(
            "-",
          );
        number_item = parseInt(reservationNumber[1], 10) + 1;
      }
      const reservation_item = String(number_item).padStart(4, "0");

      if (order)
        orderComponent = await models.OrderComponent.create(
          {
            order_component_code: `${order.order_code}-${reservation_item}`,
            order_code: order.order_code,
            material_number: euMaterial.material_number,
            location: euLocation.eu_location_code,
            quantity: quantity,
            valuation_type: euMaterial.eu_plants[0].valuation_type,
            reservation_item: "",
          },
          {
            transaction,
            req,
            models,
          },
        );
      if (!orderComponent) {
        const err = new Error("Failed to add order component");
        err.statusCode = 500;
        throw err;
      }

      const [updatedCargo, cargoManifest] =
        await models.OrderCargoManifest.update(
          {
            from: euLocation.plant_locations.unloading_point,
          },
          {
            where: { order_code: order.order_code },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

      if (updatedCargo === 0 && !cargoManifest) {
        const err = new Error(
          "Failed to update cargo manifest unloading point",
        );
        err.statusCode = 500;
        throw err;
      }

      const cargoManifestItem = await models.OrderCargoManifestItem.create(
        {
          cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
          material_number: euMaterial.material_number,
          location: euLocation.eu_location_code,
          quantity: quantity,
          sequence: "",
          company: "HCML",
          packaging_qty: 1,
          height: 1,
          length: 1,
          width: 1,
          volume: 1,
          weight: 1,
        },
        { transaction, req, models },
      );

      if (!cargoManifestItem) {
        const err = new Error("Failed to add order cargo manifest item");
        err.statusCode = 500;
        throw err;
      }
    }

    if (order.status != "open" && order.status != "draft") {
      let newSoh = req.body.quantity;
      if (
        existOrderComponent &&
        existOrderComponent.del_indicator == "deleted"
      ) {
        newSoh = quantity;
      }

      const [updateEuLoc, euLocUpdated] = await models.EuLocation.update(
        {
          soh: parseInt(euLocation.soh, 10) - newSoh,
          soh_pending: parseInt(euLocation.soh_pending, 10) + newSoh,
        },
        {
          where: { id: euLocation.id },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updateEuLoc === 0 && !euLocUpdated) {
        const err = new Error("Failed to update soh eu location");
        err.statusCode = 500;
        throw err;
      }
    }

    await transaction.commit();

    const responseEuMaterial = await models.EuMaterial.findOne({
      where: {
        material_number: euMaterial.material_number,
      },
      include: [
        {
          model: models.EuPlant,
          as: "eu_plants",
        },
        {
          model: models.EuLocation,
          as: "eu_locations",
        },
        {
          model: models.EuMaterialImage,
          as: "eu_material_images",
        },
      ],
    });

    if (!responseEuMaterial) {
      const err = new Error("Material not found");
      err.statusCode = 404;
      throw err;
    }

    orderComponent.dataValues.eu_materials = responseEuMaterial;

    return orderComponent;
  } catch (error) {
    await transaction.rollback();
    const err = new Error("Failed to create cart item: " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.createOrder = async (req) => {
  const user = req.user;

  const transaction = await sequelize.transaction();
  try {
    const status = "open";
    let order_code;
    let existOrderCode;
    do {
      order_code = `OR${generateCode.getCode()}`;
      existOrderCode = await models.Order.findOne({
        where: { order_code },
      });
    } while (existOrderCode);

    const order = await models.Order.create(
      {
        order_code,
        status,
        created_by: user.user_code,
        updated_by: user.user_code,
      },
      {
        transaction,
        req,
        models,
      },
    );

    if (!order) {
      const err = new Error("Order not created");
      err.statusCode = 400;
      throw err;
    }

    const orderSettlementRule = await models.OrderSettlementRule.bulkCreate(
      [
        {
          settlement_rule: `${order_code}-${order_code}-000-001`,
          order_code,
          object_number: order_code,
          distribution_sequence: "001",
          category: "CTR",
          settlement_receiver: null,
          percentage: 100,
          settlement_type: "FUL",
          distribution_rule_group: "000",
          created_by: user.user_code,
          updated_by: user.user_code,
        },
        {
          settlement_rule: `${order_code}-${order_code}-000-002`,
          order_code,
          object_number: order_code,
          distribution_sequence: "002",
          category: "CTR",
          percentage: 100,
          settlement_receiver: null,
          settlement_type: "PER",
          distribution_rule_group: "000",
          created_by: user.user_code,
          updated_by: user.user_code,
        },
      ],
      { transaction, req, models },
    );
    if (!orderSettlementRule) {
      const err = new Error("Order settlement rule not created");
      err.statusCode = 400;
      throw err;
    }
    let cargo_manifest_code;
    let existCargoManifestCode;
    do {
      cargo_manifest_code = `${order_code}-CM${generateCode.getCode()}`;
      existCargoManifestCode = await models.OrderCargoManifest.findOne({
        where: { cargo_manifest_code },
      });
    } while (existCargoManifestCode);

    const orderCargoManifest = await models.OrderCargoManifest.create(
      {
        cargo_manifest_code,
        order_code,
        created_by: user.user_code,
        updated_by: user.user_code,
      },

      { transaction, req, models },
    );
    if (!orderCargoManifest) {
      const err = new Error("Order cargo manifest rule not created");
      err.statusCode = 400;
      throw err;
    }

    order.order_cargo_manifest = orderCargoManifest;

    await transaction.commit();

    return order;
  } catch (error) {
    // Rollback the transaction
    await transaction.rollback();

    const err = new Error("Failed to create or save order : " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.listOrder = async (req) => {
  const urlParts = req.originalUrl.split("/");
  const lastRoute = urlParts[urlParts.length - 1].split("?")[0];
  const user = req.user;
  const whereClause = {};

  if (lastRoute == "draft") {
    whereClause.status = "draft";
    whereClause.created_by = user.user_code;

    const { order_code, description } = req.query;

    if (order_code) {
      whereClause.order_code = order_code;
    }

    if (description) {
      whereClause.description = { [Op.iLike]: `%${description}%` };
    }
  } else {
    whereClause.status = {
      [Op.notIn]: ["draft", "open"],
    };

    const { order_code, order_number, description, created_by } = req.query;

    if (order_code) {
      whereClause.order_code = order_code;
    }

    if (order_number) {
      whereClause.order_number = order_number;
    }

    if (description) {
      whereClause.description = { [Op.iLike]: `%${description}%` };
    }

    if (created_by) {
      whereClause.created_by = created_by;
    }
  }

  const query = {
    where: whereClause,
    order: [["updated_at", "DESC"]],
  };
  const data = await pagination(models.Order, query, req);

  return data;
};

exports.getOrder = async (req) => {
  const code = req.params.code;
  const order = await models.Order.findOne({
    where: {
      order_code: code,
    },
    include: [
      {
        model: models.OrderOperation,
        as: "order_operations",
        required: false,
      },
      {
        model: models.OrderSettlementRule,
        as: "order_settlement_rules",
        required: false,
      },
      {
        model: models.OrderCargoManifest,
        as: "order_cargo_manifest",
        include: {
          model: models.OrderCargoManifestItem,
          as: "order_cargo_manifest_items",
          separate: true,
          order: [
            [
              sequelize.literal(
                "CASE WHEN sequence IS NULL OR sequence = '' THEN 1 ELSE 0 END, sequence ASC",
              ),
            ],
          ],
        },
      },
      {
        model: models.OrderType,
        as: "order_type_model",
      },
      {
        model: models.FuncLocation,
        as: "func_loc_model",
      },
      {
        model: models.Equipment,
        as: "equipment_model",
      },
      {
        model: models.MainWorkCenter,
        as: "main_work_center_model",
      },
      {
        model: models.User,
        as: "ordered_for_user",
      },
      {
        model: models.User,
        as: "created_by_user",
      },
    ],
  });

  if (order) {
    let orderStatus = order.status;
    let priority = null;
    let recipients = [];

    if (order.priority) {
      priority = await models.Priority.findOne({
        where: {
          priority_type: order.order_type_model.priority_type,
          priority: order.priority,
        },
      });

      if (!priority) {
        const err = new Error(`Priority not found`);
        err.statusCode = 404;
        throw err;
      }
    }

    if (order.recipient) {
      const orderRecipients = JSON.parse(order.recipient);
      for (const orderRecipient of orderRecipients) {
        const recipient = await models.User.findOne({
          where: { user_code: orderRecipient.value },
        });

        if (!recipient) {
          const err = new Error(`Recipient not found`);
          err.statusCode = 404;
          throw err;
        }

        recipients.push({
          value: recipient.user_code,
          label: recipient.name,
        });
      }
    }

    const header = {
      order_number: order.order_number,
      reference_order: order.reference_order,
      description: order.description,
      order_type: order.order_type
        ? `${order.order_type} - ${order.order_type_model.order_type_description}`
        : null,
      priority: order.priority
        ? `${order.priority} - ${priority.priority_description}`
        : null,
      func_loc: order.func_loc
        ? `${order.func_loc} - ${order.func_loc_model.func_loc_description}`
        : null,
      equipment: order.equipment
        ? `${order.equipment} - ${order.equipment_model.equipment_name}`
        : null,
      plngrp_plant: order.plngrp_plant,
      main_work_center: order.main_work_center
        ? `${order.main_work_center} - ${order.main_work_center_model.main_work_center_desc}`
        : null,
      pm_activity_type: order.pm_activity_type,
      basic_start_date: order.basic_start_date,
      basic_finish_date: order.basic_finish_date,
      item_category: order.item_category,
      recipient: recipients.length > 0 ? recipients : null,
      unloading_point: order.unloading_point,
      bin_loc: order.bin_loc,
      ordered_for: order.ordered_for
        ? `${order.ordered_for} - ${order.ordered_for_user.name}`
        : null,
      phone_number: order.phone_number,
      shipment_date: order.shipment_date,
      shipment_destination: order.shipment_destination,
      del_indicator: order.del_indicator,
      created_at: order.created_at,
      updated_at: order.updated_at,
      created_by: `${order.created_by_user.user_code} - ${order.created_by_user.name}`,
    };

    let components = await models.OrderComponent.findAll({
      where: {
        order_code: order.order_code,
      },
      include: {
        model: models.EuMaterial,
        as: "eu_materials",
        include: [
          {
            model: models.EuMaterialImage,
            as: "eu_material_images",
          },
          {
            model: models.EuPlant,
            as: "eu_plants",
            include: [
              {
                model: models.Plant,
                as: "plants",
              },
            ],
          },
          {
            model: models.EuLocation,
            as: "eu_locations",
            include: [
              {
                model: models.PlantLocation,
                as: "plant_locations",
              },
            ],
          },
        ],
      },
    });

    components = components.map((component) => {
      return {
        ...component.toJSON(),
        short_description: component.eu_materials.short_description ?? null,
      };
    });

    let operations = [];
    for (const order_operation of order.order_operations) {
      const operation = {
        order_operation: order_operation.order_operation,
        activity_number: order_operation.activity_number,
        work_center: order_operation.work_center,
        del_indicator: order_operation.del_indicator,
      };

      operations.push(operation);
    }

    let settlement_rules = [];
    for (const [
      index_settlement_rule,
      rule,
    ] of order.order_settlement_rules.entries()) {
      let settlementReceiverValue = null;
      if (rule.category == "CTR") {
        const settlementReceiver = await models.CostCenter.findOne({
          where: { cost_center: rule.settlement_receiver },
        });

        if (settlementReceiver) {
          settlementReceiverValue = `${rule.settlement_receiver} - ${settlementReceiver.cost_center_desc}`;
        }
      } else if (rule.category == "WBS") {
        const wbsElement = await models.WbsElement.findOne({
          where: { wbs_element: rule.settlement_receiver },
        });
        if (wbsElement) {
          settlementReceiverValue = `${rule.settlement_receiver} - ${settlementReceiver.cost_center_desc}`;
        }
      } else if (rule.category == "G/L") {
        const glAccount = await models.GlAccount.findOne({
          where: { gl_account_number: rule.settlement_receiver },
        });
        if (glAccount) {
          settlementReceiverValue = `${rule.settlement_receiver} - ${glAccount.gl_account_description}`;
        }
      } else {
        settlementReceiverValue = null;
      }
      const order_settlement_rule = {
        settlement_rule: rule.settlement_rule,
        object_number: rule.object_number,
        distribution_sequence: rule.distribution_sequence,
        category: rule.category,
        settlement_receiver: settlementReceiverValue,
        percentage: rule.percentage,
        settlement_type: rule.settlement_type,
        distribution_rule_group: rule.distribution_rule_group,
        del_indicator: rule.del_indicator,
      };

      settlement_rules.push(order_settlement_rule);
    }

    let cargo_manifest = {};
    if (order.order_cargo_manifest) {
      let cargo_items = [];
      for (const cargo_item of order.order_cargo_manifest
        .order_cargo_manifest_items) {
        let euMaterial = null;
        if (cargo_item.material_number) {
          euMaterial = await models.EuMaterial.findOne({
            where: {
              material_number: cargo_item.material_number,
            },
          });
        }

        const order_cargo_manifest_item = {
          id: cargo_item.id,
          company: cargo_item.company,
          packaging_qty: cargo_item.packaging_qty,
          packaging: cargo_item.packaging,
          material_number: cargo_item.material_number,
          short_description: euMaterial ? euMaterial.short_description : null,
          location: cargo_item.location,
          quantity: cargo_item.quantity,
          sn_pn: cargo_item.sn_pn,
          reference: cargo_item.reference,
          height: cargo_item.height,
          length: cargo_item.length,
          width: cargo_item.width,
          volume: cargo_item.volume,
          weight: cargo_item.weight,
          remarks: cargo_item.remarks,
          description: euMaterial
            ? euMaterial.short_description
            : (cargo_item.description ?? null),
          uom: euMaterial ? euMaterial.uom : (cargo_item.uom ?? null),
          condition: euMaterial
            ? euMaterial.condition
            : (cargo_item.condition ?? null),
          sequence: cargo_item.sequence,
        };

        cargo_items.push(order_cargo_manifest_item);
      }

      let attentions = [];
      if (order.order_cargo_manifest.attention) {
        const cargoAttentions = JSON.parse(
          order.order_cargo_manifest.attention,
        );
        for (const cargoAttention of cargoAttentions) {
          const recipient = await models.User.findOne({
            where: { user_code: cargoAttention.value },
          });

          if (!recipient) {
            const err = new Error(`Recipient not found`);
            err.statusCode = 404;
            throw err;
          }

          attentions.push({
            value: recipient.user_code,
            label: recipient.name,
          });
        }
      }

      cargo_manifest = {
        cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
        cargo_manifest: order.order_cargo_manifest.cargo_manifest,
        attention: attentions.length > 0 ? attentions : null,
        from: order.order_cargo_manifest.from,
        to: order.order_cargo_manifest.to,
        departure_date: order.order_cargo_manifest.departure_date,
        via: order.order_cargo_manifest.via,
        name_of_carrier: order.order_cargo_manifest.name_of_carrier,
        etd: order.order_cargo_manifest.etd,
        eta: order.order_cargo_manifest.eta,
        reference: order.order_cargo_manifest.reference,
        items: cargo_items,
      };
    }

    const response = {
      order_code: order.order_code,
      approval_level: order.approval_level ?? null,
      header,
      components,
      operations,
      settlement_rules,
      cargo_manifest,
      status: orderStatus,
    };

    return response;
  } else {
    const err = new Error("order not found");
    err.statusCode = 404;
    throw err;
  }
};

exports.updateOrder = async (req) => {
  const user = req.user;
  const order_code = req.params.code;

  const order = await models.Order.findOne({
    where: { order_code },
    include: [
      {
        model: models.OrderComponent,
        as: "order_components",
      },
      {
        model: models.OrderCargoManifest,
        as: "order_cargo_manifest",
      },
    ],
  });
  if (!order) {
    const err = new Error("Order not found");
    err.statusCode = 404;
    throw err;
  }

  if (
    order.status == "processing" &&
    req.body.type != "cargo" &&
    req.body.type != "update"
  ) {
    const err = new Error("Can't update an order because status is processing");
    err.statusCode = 400;
    throw err;
  }

  let status = "draft";
  let orderType = null;
  let priority = null;
  let funcLocation = null;
  let equipment = null;
  let mainWorkCenter = null;
  let activityType = null;
  let orderedFor = null;
  let recipients = [];

  if (req.body.type == "create" || req.body.type == "update") {
    if (!req.body.header.description) {
      const err = new Error(
        "Can't create an order because header description is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.order_type) {
      const err = new Error(
        "Can't create an order because header order_type is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.func_loc) {
      const err = new Error(
        "Can't create an order because header func_loc is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.priority) {
      const err = new Error(
        "Can't create an order because header priority is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.plngrp_plant) {
      const err = new Error(
        "Can't create an order because header plngrp_plant is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.main_work_center) {
      const err = new Error(
        "Can't create an order because header main_work_center is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.pm_activity_type) {
      const err = new Error(
        "Can't create an order because header pm_activity_type is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.basic_start_date) {
      const err = new Error(
        "Can't create an order because header basic_start_date is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.basic_finish_date) {
      const err = new Error(
        "Can't create an order because header basic_finish_date is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.recipient) {
      const err = new Error(
        "Can't create an order because header recipient is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.ordered_for) {
      const err = new Error(
        "Can't create an order because header ordered_for is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.header.shipment_destination) {
      const err = new Error(
        "Can't create an order because header shipment_destination is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.operations || req.body.operations.length < 1) {
      const err = new Error(
        "Can't create an order because operations is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.settlement_rules || req.body.settlement_rules.length < 1) {
      const err = new Error(
        "Can't create an order because settlement rules is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    status = "processing";
  } else if (req.body.type == "cargo") {
    if (
      order.approval_level != "warehouse_man_sampang" &&
      order.approval_level != "warehouse_man_tanjung"
    ) {
      const err = new Error(
        "Can't update cargo manifest if approval level is not warehouse_man_sampang or warehouse_man_tanjung",
      );

      err.statusCode = 400;
      throw err;
    }
    status = null;

    if (!req.body.cargo_manifest.cargo_manifest) {
      const err = new Error(
        "Can't create an order because cargo manifest is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.cargo_manifest.attention) {
      const err = new Error(
        "Can't create an order because cargo manifest attention is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.cargo_manifest.via) {
      const err = new Error(
        "Can't create an order because cargo manifest via is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.cargo_manifest.name_of_carrier) {
      const err = new Error(
        "Can't create an order because cargo manifest name of carrier is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.cargo_manifest.etd) {
      const err = new Error(
        "Can't create an order because cargo manifest etd is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.cargo_manifest.eta) {
      const err = new Error(
        "Can't create an order because cargo manifest eta is empty",
      );
      err.statusCode = 400;
      throw err;
    }

    if (!req.body.cargo_manifest.reference) {
      const err = new Error(
        "Can't create an order because cargo manifest reference is empty",
      );
      err.statusCode = 400;
      throw err;
    }
  }

  if (req.body.header.order_type) {
    orderType = await models.OrderType.findOne({
      where: { order_type: req.body.header.order_type },
    });
    if (!orderType) {
      const err = new Error("Order type not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.priority) {
    if (!req.body.header.order_type || !orderType) {
      const err = new Error("Order type is required");
      err.statusCode = 400;
      throw err;
    }

    priority = await models.Priority.findOne({
      where: {
        priority_type: orderType.priority_type,
        priority: req.body.header.priority,
      },
    });

    if (!priority) {
      const err = new Error("Priority type not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.func_loc) {
    funcLocation = await models.FuncLocation.findOne({
      where: { func_loc: req.body.header.func_loc },
    });
    if (!funcLocation) {
      const err = new Error("Func Location not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.equipment) {
    equipment = await models.Equipment.findOne({
      where: { equipment: req.body.header.equipment },
    });
    if (!equipment) {
      const err = new Error("Equipment not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.main_work_center) {
    mainWorkCenter = await models.MainWorkCenter.findOne({
      where: { main_work_center: req.body.header.main_work_center },
    });
    if (!mainWorkCenter) {
      const err = new Error("Main work center group not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.pm_activity_type) {
    activityType = await models.ActivityType.findOne({
      where: { activity_type: req.body.header.pm_activity_type },
    });
    if (!activityType) {
      const err = new Error("Activity type group not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.ordered_for) {
    orderedFor = await models.User.findOne({
      where: { user_code: req.body.header.ordered_for },
    });
    if (!orderedFor) {
      const err = new Error("Ordered For not found");
      err.statusCode = 404;
      throw err;
    }
  }

  if (req.body.header.recipient) {
    if (Array.isArray(req.body.header.recipient)) {
      for (const recipientCode of req.body.header.recipient) {
        if (!recipientCode.value || !recipientCode.label) {
          const err = new Error(`Value and label is required in recipient`);
          err.statusCode = 400;
          throw err;
        }
        const getRecipient = await models.User.findOne({
          where: {
            user_code: recipientCode.value,
          },
        });

        if (!getRecipient) {
          const err = new Error(
            `Recipient with code ${recipientCode.value} not found`,
          );
          err.statusCode = 404;
          throw err;
        }

        recipients.push(getRecipient);
      }
    } else {
      const err = new Error("Recipient must be an array");
      err.statusCode = 400;
      throw err;
    }
  }

  const transaction = await sequelize.transaction();
  try {
    let response = null;
    if (status != null) {
      const [updated, [updatedOrder]] = await models.Order.update(
        {
          reference_order: req.body.header.reference_order ?? null,
          description: req.body.header.description ?? null,
          order_type: orderType ? orderType.order_type : null,
          priority: priority ? priority.priority : null,
          func_loc: funcLocation ? funcLocation.func_loc : null,
          equipment: equipment ? equipment.equipment : null,
          plngrp_plant: req.body.header.plngrp_plant ?? null,
          main_work_center: mainWorkCenter
            ? mainWorkCenter.main_work_center
            : null,
          pm_activity_type: activityType ? activityType.activity_type : null,
          basic_start_date: req.body.header.basic_start_date ?? null,
          basic_finish_date: req.body.header.basic_finish_date ?? null,
          bin_loc: req.body.header.bin_loc ?? null,
          item_category: "L",
          recipient:
            recipients.length > 0
              ? JSON.stringify(req.body.header.recipient)
              : null,
          ordered_for: orderedFor ? orderedFor.user_code : null,
          phone_number: req.body.header.phone_number ?? null,
          shipment_date: req.body.header.shipment_date ?? null,
          shipment_destination: req.body.header.shipment_destination ?? null,
          status,
          updated_by: user.user_code,
        },
        {
          where: { id: order.id },
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

      if (updated === 0 && !updatedOrder) {
        const err = new Error("Failed to update order");
        err.statusCode = 500;
        throw err;
      }
      if (status == "processing" && req.body.type == "create") {
        for (const order_component of order.order_components) {
          const euLocation = await models.EuLocation.findOne({
            where: {
              material_number: order_component.material_number,
              soh: {
                [Op.gte]: order_component.quantity,
              },
              eu_location_code: order_component.location,
            },
            include: [
              {
                model: models.PlantLocation,
                as: "plant_locations",
                required: true,
                where: {
                  unloading_point: order.unloading_point,
                },
              },
            ],
          });

          if (!euLocation) {
            const err = new Error(
              `Eu Location with same unloading point not found or out of stock for material ${order_component.material_number}`,
            );

            err.statusCode = 404;
            throw err;
          }

          if (euLocation.soh < order_component.quantity) {
            const err = new Error(
              `Eu Location soh is out of stock for material ${order_component.material_number}`,
            );

            err.statusCode = 400;
            throw err;
          }

          const newSoh =
            parseInt(euLocation.soh, 10) - order_component.quantity;
          const newSohPending =
            parseInt(euLocation.soh_pending, 10) + order_component.quantity;
          const [updateEuLocation, [updatedEuLoc]] =
            await models.EuLocation.update(
              {
                soh: newSoh,
                soh_pending: newSohPending,
              },
              {
                where: {
                  id: euLocation.id,
                },
                transaction,
                returning: true,
                individualHooks: true,
                req,
                models,
              },
            );

          if (updateEuLocation === 0 && !updatedEuLoc) {
            const err = new Error("Failed to update eu location");
            err.statusCode = 500;
            throw err;
          }
        }
      }

      let exist_order_operation = [];
      let index_order_operation = 0;
      for (const operation of req.body.operations) {
        if (!operation.activity_number) {
          const err = new Error(
            `Can't create an order because operation activity_number index ${
              index_order_operation + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!operation.work_center) {
          const err = new Error(
            `Can't create an order because operation work_center index ${
              index_order_operation + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        const order_operation = `${order_code}-${operation.activity_number}`;
        if (exist_order_operation.includes(order_operation)) {
          const err = new Error(
            `Duplicate order_operation detected ${order_operation}`,
          );
          err.statusCode = 400;
          throw err;
        }

        if (operation.order_operation) {
          const existOrderOperation = await models.OrderOperation.findOne({
            where: {
              order_operation: {
                [Op.eq]: order_operation,
                [Op.ne]: operation.order_operation,
              },
            },
          });

          if (existOrderOperation) {
            const err = new Error(
              `Order operation already exist in index ${
                index_order_operation + 1
              }`,
            );

            err.statusCode = 400;
            throw err;
          }

          const thisOrderOperation = await models.OrderOperation.findOne({
            where: {
              order_operation: operation.order_operation,
            },
          });

          if (!thisOrderOperation) {
            const err = new Error(
              `Order operation not found in index ${index_order_operation + 1}`,
            );

            err.statusCode = 404;
            throw err;
          }

          const [updatedOrderOperation, [orderOperation]] =
            await models.OrderOperation.update(
              {
                order_operation,
                activity_number: operation.activity_number,
                work_center: operation.work_center,
                del_indicator:
                  thisOrderOperation.del_indicator == "sap"
                    ? operation.work_center == thisOrderOperation.work_center
                      ? thisOrderOperation.del_indicator
                      : "updated"
                    : thisOrderOperation.del_indicator == "deleted"
                      ? "updated"
                      : thisOrderOperation.del_indicator,
                updated_by: user.user_code,
              },
              {
                where: {
                  id: thisOrderOperation.id,
                },
                transaction,
                individualHooks: true,
                req,
                models,
              },
            );

          if (updatedOrderOperation === 0 && !orderOperation) {
            const err = new Error("Failed to update Order operation");
            err.statusCode = 500;
            throw err;
          }
        } else {
          const existOrderOperation = await models.OrderOperation.findOne({
            where: {
              order_operation: {
                [Op.eq]: order_operation,
              },
            },
          });

          if (!existOrderOperation) {
            const orderOperation = await models.OrderOperation.create(
              {
                order_operation,
                order_code,
                activity_number: operation.activity_number,
                work_center: operation.work_center,
                created_by: user.user_code,
                updated_by: user.user_code,
              },
              { transaction, req, models },
            );

            if (!orderOperation) {
              const err = new Error("Order operation not created");
              err.statusCode = 400;
              throw err;
            }
          } else {
            const [updatedOrderOperation, [orderOperation]] =
              await models.OrderOperation.update(
                {
                  order_operation,
                  activity_number: operation.activity_number,
                  work_center: operation.work_center,
                  del_indicator:
                    existOrderOperation.del_indicator == "sap"
                      ? operation.work_center == existOrderOperation.work_center
                        ? existOrderOperation.del_indicator
                        : "updated"
                      : existOrderOperation.del_indicator == "deleted"
                        ? "updated"
                        : existOrderOperation.del_indicator,
                  updated_by: user.user_code,
                },
                {
                  where: {
                    order_operation: existOrderOperation.order_operation,
                  },
                  transaction,
                  individualHooks: true,
                  req,
                  models,
                },
              );

            if (updatedOrderOperation === 0 && !orderOperation) {
              const err = new Error("Failed to update Order operation");
              err.statusCode = 500;
              throw err;
            }
          }
        }

        exist_order_operation.push(order_operation);
        index_order_operation++;
      }

      const notExistOperations = await models.OrderOperation.findAll({
        where: {
          order_code,
          order_operation: {
            [Op.notIn]: exist_order_operation,
          },
        },
      });
      for (const notExistOperation of notExistOperations) {
        if (notExistOperation.del_indicator == null) {
          await notExistOperation.destroy({
            transaction,
            individualHooks: true,
            req,
            models,
          });
        } else {
          await notExistOperation.update(
            { del_indicator: "deleted" },
            { transaction, individualHooks: true, req, models },
          );
        }
      }

      let exist_settlement_rule = [];
      let index_settlement_rule = 0;
      for (const rule of req.body.settlement_rules) {
        if (!rule.object_number) {
          const err = new Error(
            `Can't create an order because settlement rules object_number index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!rule.distribution_sequence) {
          const err = new Error(
            `Can't create an order because settlement rules distribution_sequence index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!rule.category) {
          const err = new Error(
            `Can't create an order because settlement rules category index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        const validSettlementCategories = ["CTR", "G/L", "WBS"];

        if (!validSettlementCategories.includes(rule.category)) {
          const err = new Error(
            `Invalid value for category at index ${
              index_settlement_rule + 1
            }. Must be one of: ${validSettlementCategories.join(", ")}`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!rule.settlement_receiver) {
          const err = new Error(
            `Can't create an order because settlement rules settlement_receiver index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!rule.percentage) {
          const err = new Error(
            `Can't create an order because settlement rules percentage index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!rule.settlement_type && rule.settlement_type != "") {
          const err = new Error(
            `Can't create an order because settlement rules settlement_type index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!rule.distribution_rule_group) {
          const err = new Error(
            `Can't create an order because settlement rules distribution_rule_group index ${
              index_settlement_rule + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        let settlementReceiverValue = null;

        if (rule.category == "CTR") {
          const settlementReceiver = await models.CostCenter.findOne({
            where: { cost_center: rule.settlement_receiver },
          });

          if (!settlementReceiver) {
            const err = new Error(
              `Settlement receiver not found at index ${
                index_settlement_rule + 1
              } is empty`,
            );

            err.statusCode = 404;
            throw err;
          }

          settlementReceiverValue = settlementReceiver.cost_center;
        } else if (rule.category == "WBS") {
          const wbsElement = await models.WbsElement.findOne({
            where: { wbs_element: rule.settlement_receiver },
          });
          if (!wbsElement) {
            const err = new Error(
              `Settlement receiver not found at index ${
                index_settlement_rule + 1
              } is empty`,
            );

            err.statusCode = 404;
            throw err;
          }

          settlementReceiverValue = wbsElement.wbs_element;
        } else {
          const glAccount = await models.GlAccount.findOne({
            where: { gl_account_number: rule.settlement_receiver },
          });
          if (!glAccount) {
            const err = new Error(
              `Settlement receiver not found at index ${
                index_settlement_rule + 1
              } is empty`,
            );

            err.statusCode = 404;
            throw err;
          }

          settlementReceiverValue = glAccount.gl_account_number;
        }

        const settlement_rule = `${order_code}-${rule.object_number}-${rule.distribution_rule_group}-${rule.distribution_sequence}`;
        if (exist_settlement_rule.includes(settlement_rule)) {
          const err = new Error(
            `Duplicate settlement rule detected ${settlement_rule}`,
          );
          err.statusCode = 400;
          throw err;
        }

        if (rule.settlement_rule) {
          const existOrderSettlementRule =
            await models.OrderSettlementRule.findOne({
              where: {
                settlement_rule: {
                  [Op.eq]: settlement_rule,
                  [Op.ne]: rule.settlement_rule,
                },
              },
            });

          if (existOrderSettlementRule) {
            const err = new Error(
              `Order settlement rule already exist in index ${
                index_settlement_rule + 1
              }`,
            );

            err.statusCode = 400;
            throw err;
          }

          const thisOrderSettlementRule =
            await models.OrderSettlementRule.findOne({
              where: {
                settlement_rule: rule.settlement_rule,
              },
            });

          if (!thisOrderSettlementRule) {
            const err = new Error(
              `Order settlement rule not found in index ${
                index_settlement_rule + 1
              }`,
            );

            err.statusCode = 404;
            throw err;
          }

          const [updatedOrderSettlementRule, [orderSettlementRule]] =
            await models.OrderSettlementRule.update(
              {
                settlement_rule,
                object_number: rule.object_number,
                distribution_sequence: rule.distribution_sequence,
                category: rule.category,
                settlement_receiver: settlementReceiverValue,
                percentage: rule.percentage,
                settlement_type: rule.settlement_type,
                distribution_rule_group: rule.distribution_rule_group,
                del_indicator:
                  thisOrderSettlementRule.del_indicator == "sap"
                    ? rule.category == thisOrderSettlementRule.category &&
                      rule.percentage == thisOrderSettlementRule.percentage &&
                      rule.settlement_type ==
                        thisOrderSettlementRule.settlement_type &&
                      settlementReceiverValue ==
                        thisOrderSettlementRule.settlement_receiver
                      ? thisOrderSettlementRule.del_indicator
                      : "updated"
                    : thisOrderSettlementRule.del_indicator == "deleted"
                      ? "updated"
                      : thisOrderSettlementRule.del_indicator,
                updated_by: user.user_code,
              },
              {
                where: {
                  settlement_rule: rule.settlement_rule,
                },
                transaction,
                individualHooks: true,
                req,
                models,
              },
            );

          if (updatedOrderSettlementRule === 0 && !orderSettlementRule) {
            const err = new Error("Failed to update Order settlement rule");
            err.statusCode = 500;
            throw err;
          }
        } else {
          const existOrderSettlementRule =
            await models.OrderSettlementRule.findOne({
              where: {
                settlement_rule: {
                  [Op.eq]: settlement_rule,
                },
              },
            });

          if (!existOrderSettlementRule) {
            const orderSettlementRule = await models.OrderSettlementRule.create(
              {
                settlement_rule,
                order_code,
                object_number: rule.object_number,
                distribution_sequence: rule.distribution_sequence,
                category: rule.category,
                settlement_receiver: settlementReceiverValue,
                percentage: rule.percentage,
                settlement_type: rule.settlement_type,
                distribution_rule_group: rule.distribution_rule_group,
                created_by: user.user_code,
                updated_by: user.user_code,
              },
              { transaction, req, models },
            );
            if (!orderSettlementRule) {
              const err = new Error("Order settlement rule not created");
              err.statusCode = 400;
              throw err;
            }
          } else {
            const [updatedOrderSettlementRule, [orderSettlementRule]] =
              await models.OrderSettlementRule.update(
                {
                  settlement_rule,
                  object_number: rule.object_number,
                  distribution_sequence: rule.distribution_sequence,
                  category: rule.category,
                  settlement_receiver: settlementReceiverValue,
                  percentage: rule.percentage,
                  settlement_type: rule.settlement_type,
                  distribution_rule_group: rule.distribution_rule_group,
                  del_indicator:
                    existOrderSettlementRule.del_indicator == "sap"
                      ? rule.category == existOrderSettlementRule.category &&
                        rule.percentage ==
                          existOrderSettlementRule.percentage &&
                        rule.settlement_type ==
                          existOrderSettlementRule.settlement_type &&
                        settlementReceiverValue ==
                          existOrderSettlementRule.settlement_receiver
                        ? existOrderSettlementRule.del_indicator
                        : "updated"
                      : existOrderSettlementRule.del_indicator == "deleted"
                        ? "updated"
                        : existOrderSettlementRule.del_indicator,
                  updated_by: user.user_code,
                },
                {
                  where: {
                    settlement_rule: existOrderSettlementRule.settlement_rule,
                  },
                  transaction,
                  individualHooks: true,
                  req,
                  models,
                },
              );

            if (updatedOrderSettlementRule === 0 && !orderSettlementRule) {
              const err = new Error("Failed to update Order settlement rule");
              err.statusCode = 500;
              throw err;
            }
          }
        }

        exist_settlement_rule.push(settlement_rule);
        index_settlement_rule++;
      }

      const notExistSettlements = await models.OrderSettlementRule.findAll({
        where: {
          order_code,
          settlement_rule: {
            [Op.notIn]: exist_settlement_rule,
          },
        },
      });

      for (const notExistSettlement of notExistSettlements) {
        if (notExistSettlement.del_indicator == null) {
          await notExistSettlement.destroy({
            transaction,
            individualHooks: true,
            req,
            models,
          });
        } else {
          await notExistSettlement.update(
            { del_indicator: "deleted" },
            { transaction, individualHooks: true, req, models },
          );
        }
      }

      response = updatedOrder;
    } else {
      let attentions = [];
      if (req.body.cargo_manifest.attention) {
        if (Array.isArray(req.body.cargo_manifest.attention)) {
          for (const attentionCode of req.body.cargo_manifest.attention) {
            if (!attentionCode.value || !attentionCode.label) {
              const err = new Error(`Value and label is required in attention`);
              err.statusCode = 400;
              throw err;
            }
            const getRecipient = await models.User.findOne({
              where: {
                user_code: attentionCode.value,
              },
            });

            if (!getRecipient) {
              const err = new Error(
                `Recipient with code ${attentionCode.value} not found`,
              );
              err.statusCode = 404;
              throw err;
            }

            attentions.push(getRecipient);
          }
        } else {
          const err = new Error("Attention must be an array");
          err.statusCode = 400;
          throw err;
        }
      }

      const [updatedCargo, [cargoManifest]] =
        await models.OrderCargoManifest.update(
          {
            cargo_manifest: req.body.cargo_manifest.cargo_manifest ?? null,
            attention:
              attentions.length > 0
                ? JSON.stringify(req.body.cargo_manifest.attention)
                : null,
            to: req.body.cargo_manifest.to ?? null,
            departure_date: req.body.cargo_manifest.departure_date ?? null,
            via: req.body.cargo_manifest.via ?? null,
            name_of_carrier: req.body.cargo_manifest.name_of_carrier ?? null,
            etd: req.body.cargo_manifest.etd ?? null,
            eta: req.body.cargo_manifest.eta ?? null,
            reference: req.body.cargo_manifest.reference ?? null,
            updated_by: user.user_code,
          },
          {
            where: { order_code: order.order_code },
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );

      if (updatedCargo === 0 && !cargoManifest) {
        const err = new Error("Failed to update order");
        err.statusCode = 500;
        throw err;
      }

      let exist_cargo_items = [];
      let not_delete_cargo_item_id = [];
      let index_cargo_item = 0;
      for (const item of req.body.cargo_manifest.items) {
        if (!item.quantity) {
          const err = new Error(
            `Can't create an order because cargo manifest item quantity index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.company) {
          const err = new Error(
            `Can't create an order because cargo manifest item company index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.packaging_qty) {
          const err = new Error(
            `Can't create an order because cargo manifest item packaging qty index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.packaging) {
          const err = new Error(
            `Can't create an order because cargo manifest item packaging index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        // if (!item.sn_pn) {
        //     throw new Error(
        //         `Can't create an order because cargo manifest item sn_pn index ${
        //             index_cargo_item + 1
        //         } is empty`
        //     )
        // }

        if (!item.reference) {
          const err = new Error(
            `Can't create an order because cargo manifest item reference index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.height) {
          const err = new Error(
            `Can't create an order because cargo manifest item height index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.length) {
          const err = new Error(
            `Can't create an order because cargo manifest item length index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.width) {
          const err = new Error(
            `Can't create an order because cargo manifest item width index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.volume) {
          const err = new Error(
            `Can't create an order because cargo manifest item volume index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        if (!item.weight) {
          const err = new Error(
            `Can't create an order because cargo manifest item weight index ${
              index_cargo_item + 1
            } is empty`,
          );

          err.statusCode = 400;
          throw err;
        }

        // if (!item.sequence || item.sequence == "") {
        //     throw new Error(
        //         `Can't create an order because cargo manifest item sequence index ${
        //             index_cargo_item + 1
        //         } is either empty`
        //     )
        // }

        if (!item.material_number) {
          if (!item.description) {
            const err = new Error(
              `Can't create an order because cargo manifest item description index ${
                index_cargo_item + 1
              } is empty`,
            );

            err.statusCode = 400;
            throw err;
          }

          if (!item.uom) {
            const err = new Error(
              `Can't create an order because cargo manifest item uom index ${
                index_cargo_item + 1
              } is empty`,
            );

            err.statusCode = 400;
            throw err;
          }

          if (!item.condition) {
            const err = new Error(
              `Can't create an order because cargo manifest item condition index ${
                index_cargo_item + 1
              } is empty`,
            );

            err.statusCode = 400;
            throw err;
          }
        }

        if (item.material_number && item.location) {
          if (
            exist_cargo_items.includes(
              `${item.material_number},${item.location}`,
            )
          ) {
            const err = new Error(
              `Duplicate cargo manifest item detected ${item.material_number}`,
            );
            err.statusCode = 400;
            throw err;
          }
        }

        if (item.id) {
          const updateDataItem = {
            company: item.company,
            packaging_qty: item.packaging_qty,
            packaging: item.packaging,
            material_number: item.material_number ?? null,
            location: item.location ?? null,
            quantity: item.quantity,
            sn_pn: item.sn_pn,
            reference: item.reference,
            height: item.height,
            length: item.length,
            width: item.width,
            volume: item.volume,
            weight: item.weight,
            remarks: item.remarks ?? null,
            sequence: item.sequence,
            ...(item.material_number
              ? {}
              : {
                  description: item.description ?? null,
                  uom: item.uom ?? null,
                  condition: item.condition ?? null,
                }),
          };

          const [updatedOrderCargoManifestItem, [orderCargoManifestItem]] =
            await models.OrderCargoManifestItem.update(updateDataItem, {
              where: {
                id: item.id,
              },
              transaction,
              individualHooks: true,
              req,
              models,
            });

          if (updatedOrderCargoManifestItem === 0 && !orderCargoManifestItem) {
            const err = new Error("Failed to update Order cargo manifest item");
            err.statusCode = 500;
            throw err;
          }

          not_delete_cargo_item_id.push(item.id);
        } else {
          if (item.material_number) {
            const existOrderCargoManifestItem =
              await models.OrderCargoManifestItem.findOne({
                where: {
                  material_number: {
                    [Op.eq]: item.material_number,
                  },
                  location: item.location ?? null,
                  cargo_manifest_code: {
                    [Op.eq]: order.order_cargo_manifest.cargo_manifest_code,
                  },
                },
              });

            if (!existOrderCargoManifestItem) {
              const orderCargoManifestItem =
                await models.OrderCargoManifestItem.create(
                  {
                    cargo_manifest_code:
                      order.order_cargo_manifest.cargo_manifest_code,
                    company: item.company,
                    packaging_qty: item.packaging_qty,
                    packaging: item.packaging,
                    material_number: item.material_number,
                    location: item.location ?? null,
                    quantity: item.quantity,
                    sn_pn: item.sn_pn,
                    reference: item.reference,
                    height: item.height,
                    length: item.length,
                    width: item.width,
                    volume: item.volume,
                    weight: item.weight,
                    remarks: item.remarks ?? null,
                    sequence: item.sequence,
                  },
                  { transaction, req, models },
                );
              if (!orderCargoManifestItem) {
                const err = new Error("Order settlement rule not created");
                err.statusCode = 400;
                throw err;
              }

              not_delete_cargo_item_id.push(orderCargoManifestItem.id);
            } else {
              const [updatedOrderCargoManifestItem, [orderCargoManifestItem]] =
                await models.OrderCargoManifestItem.update(
                  {
                    company: item.company,
                    packaging_qty: item.packaging_qty,
                    packaging: item.packaging,
                    material_number: item.material_number,
                    location: item.location ?? null,
                    quantity: item.quantity,
                    sn_pn: item.sn_pn,
                    reference: item.reference,
                    height: item.height,
                    length: item.length,
                    width: item.width,
                    volume: item.volume,
                    weight: item.weight,
                    remarks: item.remarks ?? null,
                    sequence: item.sequence,
                  },
                  {
                    where: {
                      id: existOrderCargoManifestItem.id,
                    },
                    transaction,
                    individualHooks: true,
                    req,
                    models,
                  },
                );

              if (
                updatedOrderCargoManifestItem === 0 &&
                !orderCargoManifestItem
              ) {
                const err = new Error(
                  "Failed to update Order cargo manifest item",
                );
                err.statusCode = 500;
                throw err;
              }

              not_delete_cargo_item_id.push(orderCargoManifestItem.id);
            }
          } else {
            const orderCargoManifestItem =
              await models.OrderCargoManifestItem.create(
                {
                  cargo_manifest_code:
                    order.order_cargo_manifest.cargo_manifest_code,
                  company: item.company,
                  packaging_qty: item.packaging_qty,
                  packaging: item.packaging,
                  quantity: item.quantity,
                  sn_pn: item.sn_pn,
                  reference: item.reference,
                  height: item.height,
                  length: item.length,
                  width: item.width,
                  volume: item.volume,
                  weight: item.weight,
                  remarks: item.remarks ?? null,
                  description: item.description ?? null,
                  uom: item.uom ?? null,
                  condition: item.condition ?? null,
                  sequence: item.sequence,
                },
                { transaction, req, models },
              );
            if (!orderCargoManifestItem) {
              const err = new Error("Order settlement rule not created");
              err.statusCode = 400;
              throw err;
            }

            not_delete_cargo_item_id.push(orderCargoManifestItem.id);
          }
        }

        if (item.material_number && item.location) {
          exist_cargo_items.push(`${item.material_number},${item.location}`);
        }
        index_cargo_item++;
      }

      if (exist_cargo_items) {
        const combinedConditions = exist_cargo_items.map((item) => {
          const parts = item.split(",");
          const material_number = parts[0];
          const location = parts[1];
          return { material_number, location };
        });

        await models.OrderCargoManifestItem.destroy({
          where: {
            cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
            [Op.not]: {
              [Op.or]: combinedConditions,
            },
          },
          transaction,
          individualHooks: true,
          req,
          models,
        });
      }

      if (not_delete_cargo_item_id) {
        await models.OrderCargoManifestItem.destroy({
          where: {
            cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
            id: {
              [Op.notIn]: not_delete_cargo_item_id,
            },
          },
          transaction,
          individualHooks: true,
          req,
          models,
        });
      }

      response = order;
    }

    await transaction.commit();

    return response;
  } catch (error) {
    // Rollback the transaction
    await transaction.rollback();

    const err = new Error("Failed to create or save order : " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.createOrUpdateComponent = async (req) => {
  const payload = req.body;
  const transaction = await sequelize.transaction();

  try {
    const [orderComponent, created] = await models.OrderComponent.upsert(
      {
        order_component_code: payload.order_component_code,
        order_code: payload.order_code,
        material_number: payload.material_number,
        quantity: payload.quantity,
        reservation_item: payload.reservation_item,
        reservation_number: payload.reservation_number ?? null,
        activity_number: payload.activity_number ?? null,
      },
      { transaction, req, models },
    );

    await transaction.commit();

    return orderComponent;
  } catch (error) {
    await transaction.rollback();
    const err = new Error(
      "Failed to create or update order component: " + error.message,
    );
    err.statusCode = 500;
    throw err;
  }
};

exports.createOrUpdateOperation = async (req) => {
  const payload = req.body;
  const user = req.user;
  const transaction = await sequelize.transaction();

  try {
    const [orderOperation, created] = await models.OrderOperation.upsert(
      {
        order_operation: payload.order_operation,
        order_code: payload.order_code,
        activity_number: payload.activity_number,
        work_center: payload.work_center,
        created_by: user.user_code,
        updated_by: user.user_code,
      },
      { transaction, req, models },
    );

    await transaction.commit();

    return orderOperation;
  } catch (error) {
    await transaction.rollback();
    const err = new Error(
      "Failed to create or update order operation: " + error.message,
    );
    err.statusCode = 500;
    throw err;
  }
};

exports.createOrUpdateSettlement = async (req) => {
  const payload = req.body;
  const user = req.user;
  const transaction = await sequelize.transaction();

  try {
    const [orderSettlementRule, created] =
      await models.OrderSettlementRule.upsert(
        {
          settlement_rule: payload.settlement_rule,
          order_code: payload.order_code,
          object_number: payload.object_number,
          distribution_sequence: payload.distribution_sequence,
          category: payload.category,
          settlement_receiver: payload.settlement_receiver,
          percentage: payload.percentage,
          settlement_type: payload.settlement_type,
          distribution_rule_group: payload.distribution_rule_group,
          created_by: user.user_code,
          updated_by: user.user_code,
        },
        { transaction, req, models },
      );

    await transaction.commit();

    return orderSettlementRule;
  } catch (error) {
    await transaction.rollback();
    const err = new Error(
      "Failed to create or update order settlement rule: " + error.message,
    );
    err.statusCode = 500;
    throw err;
  }
};

exports.createOrUpdateOrder = async (req) => {
  const payload = req.body;
  const user = req.user;
  const transaction = await sequelize.transaction();

  try {
    const [order, created] = await models.Order.upsert(
      {
        order_code: payload.order_code,
        order_number: payload.order_code ?? null,
        reference_order: payload.reference_order ?? null,
        description: payload.description ?? null,
        order_type: payload.order_type ?? null,
        priority: payload.priority ?? null,
        func_loc: payload.func_loc ?? null,
        equipment: payload.equipment ?? null,
        plngrp_plant: payload.plngrp_plant ?? null,
        main_work_center: payload.main_work_center ?? null,
        pm_activity_type: payload.pm_activity_type ?? null,
        basic_start_date: payload.basic_start_date ?? null,
        basic_finish_date: payload.basic_finish_date ?? null,
        item_category: "L",
        recipient: payload.recipient ?? null,
        phone_number: payload.phone_number ?? null,
        shipment_date: payload.shipment_date ?? null,
        shipment_destination: payload.shipment_destination ?? null,
        ordered_for: payload.ordered_for ?? null,
        status: payload.status,
        unloading_point: payload.unloading_point ?? null,
        created_by: user.user_code,
        updated_by: user.user_code,
      },
      { transaction, req, models },
    );

    await transaction.commit();

    return order;
  } catch (error) {
    await transaction.rollback();
    const err = new Error(
      "Failed to create or update order : " + error.message,
    );
    err.statusCode = 500;
    throw err;
  }
};

exports.deleteOrderComponent = async (req) => {
  const order_code = req.params.code;
  const transaction = await sequelize.transaction();

  try {
    const order = await models.Order.findOne({
      where: { order_code },
      include: [
        {
          model: models.OrderCargoManifest,
          as: "order_cargo_manifest",
        },
      ],
    });

    if (!order) {
      const err = new Error("Order not found");
      err.statusCode = 404;
      throw err;
    }

    if (order.status != "open" && order.status != "draft") {
      const err = new Error(
        "Can't delete order component because order status is processing",
      );
      err.statusCode = 400;
      throw err;
    }

    const deleted = await models.OrderComponent.destroy({
      where: {
        order_code: order.order_code,
        del_indicator: {
          [Op.is]: null,
        },
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });

    if (!deleted) {
      const err = new Error("Failed to delete component");
      err.statusCode = 500;
      throw err;
    }

    const deletedCargoItem = await models.OrderCargoManifestItem.destroy({
      where: {
        cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });
    if (deletedCargoItem === 0) {
      const err = new Error("cargo manifest item not found or already deleted");
      err.statusCode = 404;
      throw err;
    }

    await order.update(
      { unloading_point: null },
      { returning: true, transaction, individualHooks: true, req, models },
    );

    const [updatedCargo, cargoManifest] =
      await models.OrderCargoManifest.update(
        {
          from: null,
        },
        {
          where: {
            order_code: order.order_code,
          },
          returning: true,
          transaction,
          individualHooks: true,
          req,
          models,
        },
      );

    if (updatedCargo === 0 && !cargoManifest) {
      const err = new Error("Failed to update cargo manifest unloading point");
      err.statusCode = 500;
      throw err;
    }

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    const err = new Error("Failed to delete : " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.deleteComponentRejected = async (req, order_code) => {
  const order = await models.Order.findOne({
    where: {
      order_code: order_code,
    },
    include: [
      {
        model: models.OrderComponent,
        as: "order_components",
        include: [
          {
            model: models.EuLocation,
            as: "eu_location",
          },
        ],
      },
    ],
  });
  if (!order) {
    const err = new Error("Order not found");
    err.statusCode = 404;
    throw err;
  }
  if (order.status != "rejected") {
    const err = new Error("Order status is not rejected");
    err.statusCode = 400;
    throw err;
  }
  const transaction = await sequelize.transaction();
  try {
    for (const order_component of order.order_components) {
      const newSoh =
        parseInt(order_component.eu_location.soh, 10) +
        parseInt(order_component.quantity, 10);
      const newSohPending =
        parseInt(order_component.eu_location.soh_pending, 10) -
        parseInt(order_component.quantity, 10);
      const [updateOrderComponent, [orderComponentUpdated]] =
        await models.EuLocation.update(
          {
            soh: newSoh,
            soh_pending: newSohPending,
          },
          {
            where: {
              id: order_component.eu_location.id,
            },
            returning: true,
            transaction,
            individualHooks: true,
            req,
            models,
          },
        );
      if (updateOrderComponent === 0 && !orderComponentUpdated) {
        const err = new Error("Failed to update eu location soh");
        err.statusCode = 500;
        throw err;
      }
    }
    await transaction.commit();
    return order;
  } catch (error) {
    // Rollback the transaction
    await transaction.rollback();
    const err = new Error("Failed to rejected : " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.deleteOrderDraft = async (req) => {
  const order_code = req.params.code;

  const order = await models.Order.findOne({
    where: { order_code },
    include: [
      {
        model: models.OrderCargoManifest,
        as: "order_cargo_manifest",
      },
    ],
  });
  if (!order) {
    const err = new Error("Order not found");
    err.statusCode = 404;
    throw err;
  }

  if (order.status != "draft") {
    const err = new Error("Order status is not draft");
    err.statusCode = 400;
    throw err;
  }

  const transaction = await sequelize.transaction();
  try {
    await models.OrderCargoManifestItem.destroy({
      where: {
        cargo_manifest_code: order.order_cargo_manifest.cargo_manifest_code,
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });

    await models.OrderCargoManifest.destroy({
      where: {
        order_code: order.order_code,
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });

    await models.OrderSettlementRule.destroy({
      where: {
        order_code: order.order_code,
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });

    await models.OrderOperation.destroy({
      where: {
        order_code: order.order_code,
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });

    await models.OrderComponent.destroy({
      where: {
        order_code: order.order_code,
      },
      transaction,
      individualHooks: true,
      req,
      models,
    });

    await order.destroy({
      transaction,
      individualHooks: true,
      req,
      models,
    });

    await transaction.commit();

    return { message: "order draft deleted successfully" };
  } catch (error) {
    // Rollback the transaction
    await transaction.rollback();

    const err = new Error("Failed to delete order draft: " + error.message);
    err.statusCode = 500;
    throw err;
  }
};

exports.getSummaryOrder = async (req) => {
  const orders = await models.Order.findAll({
    attributes: ["status", "approval_level"],
  });

  const result = { waiting: 0, packaging: 0, shipment: 0, received: 0 };

  for (let order of orders) {
    const { status, approval_level } = order.toJSON();
    if (!approval_level) continue;

    if (
      (approval_level === "head_of_department" ||
        approval_level === "manager_material_owner") &&
      status === "processing"
    ) {
      result.waiting += 1;
    } else if (
      approval_level.includes("warehouse_man") &&
      status === "processing"
    ) {
      result.packaging += 1;
    } else if (approval_level === "receiver" && status === "processing") {
      result.shipment += 1;
    } else if (approval_level === "receiver" && status === "approved") {
      result.received += 1;
    }
  }

  return result;
};

exports.tracking = async (req) => {
  const { material_number, order_number } = req.params;

  const foundMatnumAndOrdernum = await models.OrderComponent.findOne({
    where: {
      material_number: material_number,
    },
    include: [
      {
        model: models.Order,
        as: "order",
        where: {
          order_number: order_number,
        },
      },
    ],
  });

  if (!foundMatnumAndOrdernum) {
    const err = new Error(
      "Material Number and Order Number is not found in Workorder Process",
    );
    err.statusCode = 404;
    throw err;
  }

  const foundOrdernum = await models.Order.findOne({
    where: {
      order_code: foundMatnumAndOrdernum.order_code,
    },
  });

  if (!foundOrdernum) {
    const err = new Error(
      "Material Number and Order Number is not found in Workorder Process",
    );
    err.statusCode = 404;
    throw err;
  }

  if (foundOrdernum.status === "rejected") {
    const err = new Error("Rejected");
    err.statusCode = 400;
    throw err;
  }

  if (foundOrdernum.status === "open" || foundOrdernum.status === "draft") {
    const err = new Error("Draft");
    err.statusCode = 400;
    throw err;
  }

  if (
    (foundOrdernum.approval_level === "head_of_department" ||
      foundOrdernum.approval_level === "manager_material_owner") &&
    foundOrdernum.status === "processing"
  )
    return { status: "waiting" };

  if (
    foundOrdernum.approval_level.includes("warehouse_man") &&
    foundOrdernum.status === "processing"
  )
    return { status: "packaging" };

  if (foundOrdernum.approval_level === "receiver") {
    if (foundOrdernum.status === "processing") return { status: "shipment" };

    if (foundOrdernum.status === "approved") return { status: "received" };
  }
};

exports.nextApproval = async (req) => {
  const { order_code } = req.params;
  const order = await models.Order.findOne({
    where: { order_code: order_code },
    include: [
      {
        model: models.User,
        as: "ordered_for_user",
      },
    ],
  });
  if (!order) {
    const err = new Error("Order not found");
    err.statusCode = 404;
    throw err;
  }
  let userOrder = {};

  // Role Creator
  userOrder.creator = [];
  const created_by = await models.User.findOne({
    where: { user_code: order.created_by },
    attributes: ["name", "email", "user_code"],
  });
  created_by.setDataValue("ordered_for", order.ordered_for);
  userOrder.creator.push(created_by);

  const checkDelegation = await getDelegation(created_by.user_code, order);
  if (checkDelegation.length > 0) {
    for (let i of checkDelegation) {
      userOrder.creator.push(i);
    }
  }

  // Role Head of Department
  const ordered_for = await models.User.findOne({
    where: { user_code: order.ordered_for },
    attributes: ["name", "email", "user_code", "supervisor"],
  });
  const userHCML = await otherDB.getOtherDB(
    `SELECT * FROM public.employee_view WHERE "id"=$1`,
    process.env.DB_PMD,
    [ordered_for.user_code],
  );
  userOrder.head_of_department = [];
  if (userHCML) {
    const approverEmail = userHCML[0].approver1email.split("; ");
    for (let i of approverEmail) {
      const getUserfromPostitionPMD = await otherDB.getOtherDB(
        `SELECT * FROM public.employee_view WHERE "email"=$1`,
        process.env.DB_PMD,
        [i],
      );
      if (getUserfromPostitionPMD) {
        const supervisorPMD = {
          name: getUserfromPostitionPMD[0].name,
          email: getUserfromPostitionPMD[0].email,
          user_code: getUserfromPostitionPMD[0].id,
          ordered_for: order.ordered_for,
        };
        userOrder.head_of_department.push(supervisorPMD);

        const checkDelegation = await getDelegation(
          getUserfromPostitionPMD[0].id,
          order,
        );
        if (checkDelegation.length > 0) {
          for (let i of checkDelegation) {
            userOrder.head_of_department.push(i);
          }
        }
      }
    }
  }

  // Role Warehouse
  userOrder[`warehouse_man_${order.unloading_point}`] = [];
  const warehouse = await models.User.findAll({
    attributes: ["name", "email", "user_code"],
    include: [
      {
        model: models.Role,
        as: "roles",
        attributes: [],
        where: { role_code: `warehouse_man_${order.unloading_point}` },
        through: { attributes: [] },
      },
    ],
  });
  for (let i of warehouse) {
    i.ordered_for = order.ordered_for;
    userOrder[`warehouse_man_${order.unloading_point}`].push(i);
    const checkDelegation = await getDelegation(i.user_code, order);
    if (checkDelegation.length > 0) {
      for (let j of checkDelegation) {
        userOrder[`warehouse_man_${order.unloading_point}`].push(j);
      }
    }
  }

  // Role Suptent
  userOrder[`suptent_${order.unloading_point}`] = [];
  const suptent = await models.User.findAll({
    attributes: ["name", "email", "user_code"],
    include: [
      {
        model: models.Role,
        as: "roles",
        attributes: [],
        where: { role_code: `suptent_${order.unloading_point}` },
        through: { attributes: [] },
      },
    ],
  });
  for (let i of suptent) {
    i.ordered_for = order.ordered_for;
    userOrder[`suptent_${order.unloading_point}`].push(i);

    const checkDelegation = await getDelegation(i.user_code, order);
    if (checkDelegation.length > 0) {
      for (let j of checkDelegation) {
        userOrder[`suptent_${order.unloading_point}`].push(j);
      }
    }
  }

  // Role Receiver
  const recipient = JSON.parse(order.recipient);
  userOrder.receiver = [];
  for (let i of recipient) {
    const recipientUser = await models.User.findOne({
      where: { user_code: i.value },
      attributes: ["name", "email", "user_code"],
    });
    recipientUser.setDataValue("ordered_for", order.ordered_for);
    userOrder.receiver.push(recipientUser);

    const checkDelegation = await getDelegation(i.value, order);
    if (checkDelegation.length > 0) {
      for (let j of checkDelegation) {
        userOrder.receiver.push(recipientUser);
      }
    }
  }

  return userOrder;
};

const getDelegation = async (id, order) => {
  const userDelegation = [];
  const userHCML = await otherDB.getOtherDB(
    `SELECT * FROM public.employee_view WHERE "id"=$1`,
    process.env.DB_PMD,
    [id],
  );
  if (userHCML) {
    const delegation = await otherDB.getOtherDB(
      `SELECT * FROM public.authority WHERE "id"=$1 AND ("startDate" <= to_timestamp($2 / 1000) AND "endDate" >= to_timestamp($3 / 1000))`,
      process.env.DB_PMD,
      [userHCML[0].positionId, moment.now(), moment.now()],
    );
    if (delegation) {
      for (let i of delegation) {
        const user = await models.User.findOne({
          where: { user_code: i.delegationId },
          attributes: ["name", "email", "user_code"],
        });
        if (user) {
          user.setDataValue("ordered_for", order.ordered_for);
          userDelegation.push(user);
        }
      }
    }
  }
  return userDelegation;
};
