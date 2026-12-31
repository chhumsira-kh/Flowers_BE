import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
const Banner = sequelize.define('Banner', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  banner_name: {
     type: DataTypes.STRING(160), 
     allowNull: false 
    },
  banner_image: {
    type: DataTypes.TEXT, 
    allowNull: true 
    },


})
export default Banner