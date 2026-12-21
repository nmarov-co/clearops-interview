/**
 * webpack 5 configuration for the dev server (`yarn dev:server`) and the production build (`yarn prd:build`).
 * Loaded through @babel/register, so ES module syntax is allowed here.
 */
import path from 'path';

import HtmlWebpackPlugin from 'html-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import webpack from 'webpack';

import { APP_TITLE, DEV_SERVER_PORT } from './src/appSettings';

const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:8080';

export default (env, argv) => {
	const isProduction = argv.mode === 'production';
	const styleLoader = isProduction ? MiniCssExtractPlugin.loader : 'style-loader';

	return {
		entry: './src/index.tsx',
		output: {
			path: path.resolve(__dirname, 'dist'),
			filename: isProduction ? 'js/[name].[contenthash:8].js' : 'js/[name].js',
			publicPath: '/',
			clean: true
		},
		devtool: isProduction ? 'source-map' : 'eval-cheap-module-source-map',
		resolve: {
			extensions: ['.tsx', '.ts', '.js']
		},
		module: {
			rules: [
				{
					test: /\.[jt]sx?$/,
					exclude: /node_modules/,
					use: 'babel-loader'
				},
				{
					test: /\.module\.less$/,
					use: [
						styleLoader,
						{
							loader: 'css-loader',
							options: {
								modules: {
									namedExport: false,
									exportLocalsConvention: 'as-is',
									localIdentName: isProduction ? '[hash:base64:6]' : '[name]__[local]--[hash:base64:4]'
								}
							}
						},
						'less-loader'
					]
				},
				{
					test: /\.less$/,
					exclude: /\.module\.less$/,
					use: [styleLoader, 'css-loader', 'less-loader']
				}
			]
		},
		plugins: [
			new HtmlWebpackPlugin({ template: './public/index.html', title: APP_TITLE }),
			new webpack.DefinePlugin({ API_BASE_URL: JSON.stringify('/rest-api') }),
			...(isProduction ? [new MiniCssExtractPlugin({ filename: 'css/[name].[contenthash:8].css' })] : [])
		],
		devServer: {
			port: DEV_SERVER_PORT,
			host: '0.0.0.0',
			historyApiFallback: true,
			hot: true,
			client: { overlay: { warnings: false, errors: true } },
			proxy: [{ context: ['/rest-api'], target: API_PROXY_TARGET, changeOrigin: true }]
		},
		performance: { hints: false }
	};
};
