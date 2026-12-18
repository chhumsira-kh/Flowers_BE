import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
const Product = sequelize.define('Product', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  name: {
     type: DataTypes.STRING(160), 
     allowNull: false 
    },
  description: {
     type: DataTypes.TEXT, 
     allowNull: true 
    },
  price: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false 
  },
  image_url: { 
    type: DataTypes.TEXT, 
    allowNull: true 
  },
  is_active: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: true 
  },
  category_id: { 
    type: DataTypes.INTEGER, 
    allowNull: true 
  }
})
export default Product