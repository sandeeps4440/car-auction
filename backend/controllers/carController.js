const db = require('../database');

const getAllCars = (req, res) => {
  db.all(
    `SELECT c.* FROM cars c
     WHERE c.id NOT IN (SELECT car_id FROM sold_cars)
     ORDER BY c.created_at DESC`,
    (err, cars) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(cars || []);
    }
  );
};

const addCar = (req, res) => {
  const { name, model, year, description, starting_price, image_url } = req.body;

  if (!name || !model || !year || !starting_price) {
    return res.status(400).json({ error: 'Required fields: name, model, year, starting_price' });
  }

  db.run(
    `INSERT INTO cars (name, model, year, description, starting_price, image_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, model, year, description, starting_price, image_url],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to add car' });
      }

      res.json({
        message: 'Car added successfully',
        car: {
          id: this.lastID,
          name,
          model,
          year,
          description,
          starting_price,
          image_url
        }
      });
    }
  );
};

const getCarById = (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM cars WHERE id = ?', [id], (err, car) => {
    if (err || !car) {
      return res.status(404).json({ error: 'Car not found' });
    }
    res.json(car);
  });
};

module.exports = { getAllCars, addCar, getCarById };
