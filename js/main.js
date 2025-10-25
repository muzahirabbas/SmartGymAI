(function(){function r(e,n,t){function o(i,f){if(!n[i]){if(!e[i]){var c="function"==typeof require&&require;if(!f&&c)return c(i,!0);if(u)return u(i,!0);var a=new Error("Cannot find module '"+i+"'");throw a.code="MODULE_NOT_FOUND",a}var p=n[i]={exports:{}};e[i][0].call(p.exports,function(r){var n=e[i][1][r];return o(n||r)},p,p.exports,r,e,n,t)}return n[i].exports}for(var u="function"==typeof require&&require,i=0;i<t.length;i++)o(t[i]);return o}return r})()({1:[function(require,module,exports){
//
//import { poseSimilarity } from 'posenet-similarity';
//import { poseSimilarity } from 'posenet-similarity';
const posX = 0;
const posY = -1;
const posZ = -2.0;
const scale = 1.0;
const matches = [0.11,0.11,0.11,0.11];
const matches2 = [95.0,95.0,95.0,95.0];//the accuracy you want (depends on camera calibration)
let thresh = 100;
let renderer, scene, camera;
let loading;
let vnum = 0;
let matchcount=0;
let repcount =0;
let imgnum=0;
let loadval = 0.75; //can be 0.75 , 0.5 , 1.0 , 1.01 ...lowest for low spec pc
document.getElementById("mperc").innerText = "<br>x";
let vroidnum = ["VRoid.vrm","VRoid2.vrm"]
function getParams(){
                var idx = document.URL.indexOf('?');
                var params = new Array();
                if (idx != -1) {
                    var pairs = document.URL.substring(idx+1, document.URL.length).split('&');
                    for (var i=0; i<pairs.length; i++){
                        let nameVal = pairs[i].split('=');
                        params[nameVal[0]] = nameVal[1];
                    }
                }
                return params;
            }
   let params = getParams();
   let name = unescape(params["username"]);
   let gender = unescape(params["gender"]);
   let exercise = unescape(params["exercise"]);
   document.getElementById("rcount").innerText = "Repcount = 0";


function sleep(miliseconds) {
   var currentTime = new Date().getTime();

   while (currentTime + miliseconds >= new Date().getTime()) {
   }
}
const initRenderer = async () => {
	
	renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, logarithmicDepthBuffer: true });
	renderer.gammaOutput = true;
	renderer.setClearColor(new THREE.Color(0xffffff), 0);
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.domElement.style.position = "absolute";
	renderer.domElement.style.top = "0px";
	renderer.domElement.style.left = "0px";
	document.body.appendChild(renderer.domElement);
	renderer.setSize((window.innerWidth/4)*3,window.innerHeight);
}

const initScene = async () => {
	scene = new THREE.Scene();

	camera = new THREE.PerspectiveCamera(45, (window.innerWidth*0.75) / window.innerHeight, 1, 1000 );
	camera.position.set(0, 0, 0);

	scene.add(camera);

	let light = new THREE.AmbientLight(0xffffff, 1.0);
	scene.add(light);

	
	let result = await loadModel();

	return result;
}


let dst = {};
//pose match
// function matchp(poseVector1, poseVector2){
//   let vector1PoseXY = poseVector1.slice(0, 34);
//   let vector1Confidences = poseVector1.slice(34, 51);
//   let vector1ConfidenceSum = poseVector1.slice(51, 52);

//   let vector2PoseXY = poseVector2.slice(0, 34);

//   // First summation
//   let summation1 = 1 / vector1ConfidenceSum;

//   // Second summation
//   let summation2 = 0;
//   for (let i = 0; i < vector1PoseXY.length; i++) {
//     let tempConf = Math.floor(i / 2);
//     let tempSum = vector1Confidences[tempConf] * Math.abs(vector1PoseXY[i] - vector2PoseXY[i]);
//     summation2 = summation2 + tempSum;
//   }
//   console.log(summation1 * summation2)
//   return summation1 * summation2;
// }
// Great npm package for computing cosine similarity  
const similarity = require('compute-cosine-similarity');

// Cosine similarity as a distance function. The lower the number, the closer // the match
// poseVector1 and poseVector2 are a L2 normalized 34-float vectors (17 keypoints each  
// with an x and y. 17 * 2 = 32)
function cosineDistanceMatching(poseVector1, poseVector2) {
  let cosineSimilarity = similarity(poseVector1, poseVector2);
  let distance = 2 * (1 - cosineSimilarity);
  let retval = Math.sqrt(distance);
  //let newrit = 100-(((0.75-retval)/0.75)*100);
  //console.log(retval);
  if (retval>1.0)
  	retval=1;
  let newretval = ((100-(retval*100)));
  document.getElementById("mperc").innerText = "\n Matched ="+newretval+"%";
  //document.getElementById("similarity").text = newrit + "%";
  thresh = newretval;
}
const loadModel = async () => {
	if (!gender.localeCompare("female"))
	{
		vnum = 1;
	}
	else if (!gender.localeCompare("male"))
	{
		vnum = 0;
	}
	else
	{
		vnum = 1;
	}
	if (!gender.localeCompare("Female"))
	{
		vnum = 1;
	}
	else if (!gender.localeCompare("Male"))
	{
		vnum = 0;
	}
	else
	{
		vnum = 1;
	}
	let vrmLoader = new THREE.VRMLoader();
	let result = await new Promise(resolve => {
		vrmLoader.load("assets/"+vroidnum[vnum], (vrm) => {
			vrm.scene.position.set(posX, posY, posZ);
			vrm.scene.scale.set(scale, scale, scale);
			vrm.scene.rotation.set(0.0, Math.PI, 0.0);

			// VRMLoader doesn't support VRM Unlit extension yet so
			// converting all materials to MeshBasicMaterial here as workaround so far.
			vrm.scene.traverse((object) => {
				if(!object.material){ return; }

				if(Array.isArray(object.material)){
					for(let i = 0, il = object.material.length; i < il; i ++)
					{
						let material = new THREE.MeshBasicMaterial();
						THREE.Material.prototype.copy.call(material, object.material[i]);
						material.color.copy(object.material[i].color);
						material.map = object.material[i].map;
						material.lights = false;
						material.skinning = object.material[i].skinning;
						material.morphTargets = object.material[i].morphTargets;
						material.morphNormals = object.material[i].morphNormals;
						object.material[i] = material;
					}
				}else{
					let material = new THREE.MeshBasicMaterial();
					THREE.Material.prototype.copy.call(material, object.material);
					material.color.copy(object.material.color);
					material.map = object.material.map;
					material.lights = false;
					material.skinning = object.material.skinning;
					material.morphTargets = object.material.morphTargets;
					material.morphNormals = object.material.morphNormals;
					object.material = material;
				}
			});

			dst["hips"]       = vrm.scene.getObjectByName("J_Bip_C_Hips");
			dst["spine"]      = vrm.scene.getObjectByName("J_Bip_C_Spine");
			dst["chest"]      = vrm.scene.getObjectByName("J_Bip_C_Chest");
			dst["upperChest"] = vrm.scene.getObjectByName("J_Bip_C_UpperChest");
			dst["neck"]       = vrm.scene.getObjectByName("J_Bip_C_Neck");
			dst["head"]       = vrm.scene.getObjectByName("J_Bip_C_Head");
			dst["upperArmL"]  = vrm.scene.getObjectByName("J_Bip_L_UpperArm");
			dst["upperArmR"]  = vrm.scene.getObjectByName("J_Bip_R_UpperArm");
			dst["lowerArmL"]  = vrm.scene.getObjectByName("J_Bip_L_LowerArm");
			dst["lowerArmR"]  = vrm.scene.getObjectByName("J_Bip_R_LowerArm");
			dst["handL"]      = vrm.scene.getObjectByName("J_Bip_L_Hand");
			dst["handR"]      = vrm.scene.getObjectByName("J_Bip_R_Hand");
			dst["upperLegL"]  = vrm.scene.getObjectByName("J_Bip_L_UpperLeg");
			dst["upperLegR"]  = vrm.scene.getObjectByName("J_Bip_R_UpperLeg");
			dst["lowerLegL"]  = vrm.scene.getObjectByName("J_Bip_L_LowerLeg");
			dst["lowerLegR"]  = vrm.scene.getObjectByName("J_Bip_R_LowerLeg");
			dst["footL"]      = vrm.scene.getObjectByName("J_Bip_L_Foot");
			dst["footR"]      = vrm.scene.getObjectByName("J_Bip_R_Foot");
/*
			dst["nose"]       = vrm.scene.getObjectByName("J_Adj_C_FaceNose");
			dst["eyeL"]       = vrm.scene.getObjectByName("J_Adj_L_FaceEyeSet");
			dst["eyeR"]       = vrm.scene.getObjectByName("J_Adj_R_FaceEyeSet");

			dst["eyeLen"]     = dst["eyeR"].position.x - dst["eyeL"].position.x;

			dst["noseLen"]    = (dst["eyeR"].position.y + dst["eyeL"].position.y) / 2.0 - dst["nose"].position.y;
			dst["angleXBase"] = dst["eyeLen"] / dst["noseLen"];
*/
			scene.add(vrm.scene);
			//camera.lookAt(vrm.scene.position); 

			return resolve(vrm.scene);
		});
	});

	return result;
}
let clock = new THREE.Clock();
let stats = new Stats();
document.body.appendChild(stats.dom);

const bindPage = async () => {
	const net = await posenet.load(loadval);
	const video = await loadVideo();
	var imagepose1 = new Image();
	// imagepose1.width = "200";
	// imagepose1.height = "500";
	if (!exercise.localeCompare("DLR"))
	{
		imgnum=0;
		exercise = null;
   	}
	else if (!exercise.localeCompare("DSP"))
	{
		imgnum=2;
		exercise = null;
	}
	let imgsrcs=["ExercisesData/pose11.jpeg","ExercisesData/pose12.jpeg","ExercisesData/pose21.jpeg","ExercisesData/pose22.jpeg"];
	//let repcount =0;
	imagepose1.src = imgsrcs[imgnum];
	//console.log(imgsrcs[imgnum]);
	document.getElementById("eximg").src = imgsrcs[imgnum];
	
	/*
	let video = document.getElementById("video");
	video.width = videoWidth;
	video.height = videoHeight;
	video.src = "test.mp4";
	video.loop = true;
	video.play();
	*/
	setupGui([], net);

	const resRenderer = initRenderer();
	const resScene = initScene();

	await Promise.all([resRenderer, resScene]);
	// let cubeGeometry,cube,cubeMaterial;
	loading = document.getElementById("loading");
	loading.style.display = "none";

	const canvas = document.getElementById("output");
	const ctx = canvas.getContext("2d");
	const flipHorizontal = false;

	canvas.width = videoWidth;
	canvas.height = videoHeight;
	// let numxx;
	// cubeGeometry = new THREE.CircleGeometry(2, 100);
 //    cubeMaterial = new THREE.MeshBasicMaterial({color: 0xff33ff, side: THREE.DoubleSide, transparent: true, opacity: 0.5, depthTest: false});
 //    cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
    
	const animate = async () => {
		requestAnimationFrame(animate);
		//camera.add(cube);
    	//scene.add(cube);
		if(Object.keys(dst).length == 0){ return; }

		if(guiState.changeToArchitecture){
			guiState.net.dispose();
			guiState.net = await posenet.load(guiState.changeToArchitecture);
			guiState.changeToArchitecture = null;
		}

		const imageScaleFactor = guiState.input.imageScaleFactor;
		const outputStride = guiState.input.outputStride;

		const pose = await guiState.net.estimateSinglePose(video, imageScaleFactor, flipHorizontal, outputStride);
		let pose1 = [];
		const pose2 = await guiState.net.estimateSinglePose(imagepose1, imageScaleFactor, flipHorizontal, outputStride);
		let pose21 = [];
		for (let i=0;i<pose.keypoints.length;i++)
		{
			let normaldiv = Math.sqrt((pose.keypoints[i].position.x*pose.keypoints[i].position.x)+(pose.keypoints[i].position.y*pose.keypoints[i].position.y)); 
			
			// pose1.push(pose.keypoints[i].position.x);
			// pose1.push(pose.keypoints[i].position.y);
			
			pose1.push(pose.keypoints[i].position.x/normaldiv);
			pose1.push(pose.keypoints[i].position.y/normaldiv);
			
			let normaldiv2 = Math.sqrt((pose2.keypoints[i].position.x*pose2.keypoints[i].position.x)+(pose2.keypoints[i].position.y*pose2.keypoints[i].position.y)); 
			
			//  pose21.push(pose2.keypoints[i].position.x);
			//  pose21.push(pose2.keypoints[i].position.y);

			pose21.push(pose2.keypoints[i].position.x/normaldiv2);
			pose21.push(pose2.keypoints[i].position.y/normaldiv2);
		}
		// let sum1 =0;
		// let sum2 =0;
		// for (let i=0;i<pose.keypoints.length;i++)
		// {
		// 	pose1.push(pose.keypoints[i].score);
		// 	sum1+=pose.keypoints[i].score;
		// 	pose21.push(pose2.keypoints[i].score);
		// 	sum2+=pose2.keypoints[i].score;
		// }
		// pose1.push(sum1);
		// pose21.push(sum2);
		cosineDistanceMatching(pose1,pose21);
		//if (cosineDistanceMatching(pose1,pose21)<=matches[imgnum])
		if (thresh>=matches2[imgnum])
		{

			matchcount++;
			thresh=100;
			if (matchcount>=2)
			{
				if (imgnum==0)
				{
					imgnum=1;
					matchcount=0;
					document.getElementById("eximg").src = imgsrcs[imgnum];
				}
				else if (imgnum==1)
				{
					imgnum=0;
					matchcount=0; 
					repcount++;
					document.getElementById("rcount").innerText = "Repcount = "+repcount;
					if (repcount>=5)
					{
						window.alert("exercise Done");
						window.location = "index.html";
					}
					document.getElementById("eximg").src = imgsrcs[imgnum];
				}
				else if (imgnum==2)
				{
					imgnum=3;
					matchcount=0;
					document.getElementById("eximg").src = imgsrcs[imgnum];
				}
				else if (imgnum==3)
				{
					imgnum=2;
					repcount++;
					matchcount=0;
					document.getElementById("rcount").innerText = "Repcount = "+repcount;
					if (repcount>=5)
					{
						window.alert("exercise Done");
						window.location = "index.html";
					}
					document.getElementById("eximg").src = imgsrcs[imgnum];
				}
				//document.getElementById("eximg").src = imgsrcs[imgnum];
				//repcount++;
			}
			//thresh=100;
			sleep(2000);
		}
		thresh=100;
		//	console.log("Match");
		//console.log(cosineDistanceMatching(pose1,pose21));
		//console.log(+"\n");
		//console.log(pose1 + "\n END");
		let poses = [];
		poses.push(pose);

		let minPoseConfidence = guiState.minPoseConfidence;
		let minPartConfidence = guiState.minPartConfidence;

		// if(guiState.output.showVideo){
		// 	ctx.clearRect(0, 0, videoWidth, videoHeight);
		// 	ctx.save();
		// 	ctx.drawImage(video, 0, 0, videoWidth, videoHeight);
		// 	ctx.restore();
		// }

		const vecX = new THREE.Vector3(1, 0, 0);
		const vecY = new THREE.Vector3(0, 1, 0);
		const vecZ = new THREE.Vector3(0, 0, 1);
		const halfPi = Math.PI / 2;

		const deg2rad = (deg) => { return deg * Math.PI / 180.0; }
		const rad2deg = (rad) => { return rad * 180.0 / Math.PI; }
		const updateJoint = (src, root, node, leaf, dst, min = -360, max = 360) => {
			let from = src[leaf].clone().sub(src[node]).normalize();
			let to = src[node].clone().sub(src[root]).normalize();
			let quat = new THREE.Quaternion();
			let axis = from.clone().cross(to).normalize();
			let angle = Math.acos(from.dot(to));
			angle = Math.max(deg2rad(min), Math.min(deg2rad(max), angle));
			quat.setFromAxisAngle(axis, angle);
			dst.rotation.setFromQuaternion(quat);
		}
		const adjJoint = (x, y, z, dst) => {
			let quatX = new THREE.Quaternion();
			quatX.setFromAxisAngle(vecX, deg2rad(x));
			let quatY = new THREE.Quaternion();
			quatY.setFromAxisAngle(vecY, deg2rad(y));
			let quatZ = new THREE.Quaternion();
			quatZ.setFromAxisAngle(vecZ, -deg2rad(z));

			let quat = dst.quaternion.multiply(quatZ).multiply(quatY).multiply(quatX);
			dst.rotation.setFromQuaternion(quat);
		}
		
		//cube.remove();
		
		poses.forEach(({score, keypoints}) => {
			if(score < minPoseConfidence){ return; }

			//if(guiState.output.showPoints){ drawKeypoints(keypoints, minPartConfidence, ctx); }
			//if(guiState.output.showSkeleton){ drawSkeleton(keypoints, minPartConfidence, ctx); }
			//if(guiState.output.showBoundingBox){ drawBoundingBox(keypoints, ctx); }

			let src = {};
			src["nose"]      = keypoints[0];
			src["eyeL"]      = keypoints[1]; src["eyeR"]       = keypoints[2];
			src["earL"]      = keypoints[3]; src["earR"]       = keypoints[4];
			src["upperArmL"] = keypoints[5]; src["upperArmR"]  = keypoints[6];
			src["lowerArmL"] = keypoints[7]; src["lowerArmR"]  = keypoints[8];
			src["handL"]     = keypoints[9]; src["handR"]      = keypoints[10];
			src["upperLegL"] = keypoints[11]; src["upperLegR"] = keypoints[12];
			src["lowerLegL"] = keypoints[13]; src["lowerLegR"] = keypoints[14];
			src["footL"]     = keypoints[15]; src["footR"]     = keypoints[16];
			// console.log(JSON.stringify(keypoints));
			// console.log("\n\n\n\n");
			//numxx = parseInt(keypoints[11].position.x);
			let joint = {};
			Object.keys(src).forEach((key) => { 
				if(src[key].score > minPartConfidence){
					joint[key]  = new THREE.Vector3(src[key].position.x, videoHeight - src[key].position.y, 0);
				}
			});

			//左腕
			if(joint["upperArmL"]){
				if(joint["lowerArmL"]){
					if(joint["upperArmR"]){ 
						updateJoint(joint, "upperArmR", "upperArmL", "lowerArmL", dst["upperArmL"]); 
						//adjJoint(0, -30, 0, dst["upperArmL"]); //ダミー
					}
					if(joint["handL"]){ 
						updateJoint(joint, "upperArmL", "lowerArmL", "handL", dst["lowerArmL"]); 

						//
						let armLow2Hand = joint["handL"].clone().sub(joint["lowerArmL"]).normalize();
						let angleX = rad2deg(armLow2Hand.y) + 90;
						let angleY = Math.min(0, rad2deg(armLow2Hand.x));
						adjJoint(angleX, angleY, 0, dst["lowerArmL"]);

						dst["handL"].rotation.setFromQuaternion(new THREE.Quaternion());
						//adjJoint(0, 0, -20, dst["handL"]); //ダミー
					}
				}
			}
			//
			if(joint["upperArmR"]){
				if(joint["lowerArmR"]){
					if(joint["upperArmL"]){ 
						updateJoint(joint, "upperArmL", "upperArmR", "lowerArmR", dst["upperArmR"]); 
						//adjJoint(0, 30, 0, dst["upperArmR"]); //ダミー
					}
					if(joint["handR"]){ 
						updateJoint(joint, "upperArmR", "lowerArmR", "handR", dst["lowerArmR"]); 

						//
						let armLow2Hand = joint["handR"].clone().sub(joint["lowerArmR"]).normalize();
						let angleX = rad2deg(armLow2Hand.y) + 90;
						let angleY = Math.max(0, rad2deg(armLow2Hand.x));
						adjJoint(angleX, angleY, 0, dst["lowerArmR"]);

						dst["handR"].rotation.setFromQuaternion(new THREE.Quaternion());
						//adjJoint(0, 0, 20, dst["handR"]); //ダミー
					}
				}
			}
			//
			if(joint["upperArmL"] && joint["upperArmR"]){
				joint["upperArmLL"] = joint["upperArmL"].clone().add(vecX);
				updateJoint(joint, "upperArmLL", "upperArmL", "upperArmR", dst["upperChest"], -20, 20);
			}
			//
/*
			if(joint["eyeL"] && joint["eyeR"]){
				if(joint["nose"]){
					let quatX = new THREE.Quaternion();
					let quatY = new THREE.Quaternion();
					let quatZ = new THREE.Quaternion();
					const adjX = 0.1, minX = deg2rad(-45), maxX = deg2rad(45);
					const adjY = 0.2, minY = deg2rad(-45), maxY = deg2rad(45);
					const adjZ = 0.1, minZ = deg2rad(-45), maxZ = deg2rad(45);

					//////////////////////////////////////////////////////////
					
					let eyeL2R = joint["eyeR"].clone().sub(joint["eyeL"]).normalize();
					let eyeL2Nose = joint["nose"].clone().sub(joint["eyeL"]);

					let relEyeL2NosePrjEyeL2R = eyeL2Nose.projectOnVector(eyeL2R);
					let absEyeL2NosePrjEyeL2R = relEyeL2NosePrjEyeL2R.clone().add(joint["eyeL"]);

					let eyeLen = joint["eyeR"].clone().sub(joint["eyeL"]).length();
					let noseLen = absEyeL2NosePrjEyeL2R.clone().sub(joint["nose"]).length();

					let axisX = new THREE.Vector3(-1, 0, 0);
					let angleX = ((eyeLen / noseLen) / (dst["angleXBase"])) * adjX;
					angleX = Math.max(minX, Math.min(maxX, angleX));
					quatX.setFromAxisAngle(axisX, angleX);

					//////////////////////////////////////////////////////////
					let halfEyeLen = eyeLen / 2;
					let projLen = relEyeL2NosePrjEyeL2R.length();
					let axisY = new THREE.Vector3(0, -1, 0);

					
					let angleY = ((projLen / halfEyeLen) - 1) * adjY;
					angleY = Math.max(minY, Math.min(maxY, angleY));
					quatY.setFromAxisAngle(axisY, angleY);

					
					if(joint["upperArmL"] && joint["upperArmR"]){
						let armL2R = joint["upperArmR"].clone().sub(joint["upperArmL"]).normalize();
						let axisZ = eyeL2R.clone().cross(armL2R).normalize();
						let angleZ = Math.acos(eyeL2R.dot(armL2R)) * adjZ;
						angleZ = Math.max(minZ, Math.min(maxZ, angleZ));
						quatZ.setFromAxisAngle(axisZ, angleZ)
					}

					
					let quat = quatY.multiply(quatZ);
					dst["neck"].rotation.setFromQuaternion(quat);
					dst["head"].rotation.setFromQuaternion(quatX);
				}
			}
*/
			//
			if(joint["upperLegL"] && joint["upperLegR"]){
				joint["upperLegLL"] = joint["upperLegL"].clone().add(vecX);
				updateJoint(joint, "upperLegLL", "upperLegL", "upperLegR", dst["spine"], -10, 10);

				const adjX = 2.0;

				let pos = joint["upperLegL"].clone().add(joint["upperLegR"]).divideScalar(2);
				let x = -(pos.x - (videoWidth / 2)) / videoWidth;
				dst["hips"].position.x = x * adjX;

				//adjJoint(-20, 0, 0, dst["spine"]); //ダミー
			}
			//
			if(joint["upperLegL"]){
				if(joint["lowerLegL"]){
					if(joint["upperLegR"]){
						//
						joint["upperLegLUp"] = joint["upperLegR"].clone().sub(joint["upperLegL"]).normalize();
						joint["upperLegLUp"].applyAxisAngle(vecZ, -halfPi).add(joint["upperLegL"]);
						updateJoint(joint, "upperLegLUp", "upperLegL", "lowerLegL", dst["upperLegL"], -20, 20); 
					}
					if(joint["footL"]){ 
						updateJoint(joint, "upperLegL", "lowerLegL", "footL", dst["lowerLegL"], -20, 20); 

						//
						joint["footLDown"] = joint["footL"].clone().sub(vecY);
						updateJoint(joint, "lowerLegL", "footL", "footLDown", dst["footL"]); 
					}else{
						//
						joint["lowerLegLDown"] = joint["lowerLegL"].clone().sub(vecY);
						updateJoint(joint, "upperLegL", "lowerLegL", "lowerLegLDown", dst["lowerLegL"]); 
						updateJoint(joint, "lowerLegL", "lowerLegLDown", "lowerLegLDown", dst["footL"]); 
					}
					//adjJoint(0, 10, 0, dst["footL"]); //ダミー
				}
			}
			//
			if(joint["upperLegR"]){
				if(joint["lowerLegR"]){
					if(joint["upperLegL"]){
						//
						joint["upperLegRUp"] = joint["upperLegL"].clone().sub(joint["upperLegR"]).normalize();
						joint["upperLegRUp"].applyAxisAngle(vecZ, halfPi).add(joint["upperLegR"]);
						updateJoint(joint, "upperLegRUp", "upperLegR", "lowerLegR", dst["upperLegR"], -20, 20); 
					}
					if(joint["footR"]){ 
						updateJoint(joint, "upperLegR", "lowerLegR", "footR", dst["lowerLegR"], -20, 20); 

						//
						joint["footRDown"] = joint["footR"].clone().sub(vecY);
						updateJoint(joint, "lowerLegR", "footR", "footRDown", dst["footR"]); 
					}else{
						//
						joint["lowerLegRDown"] = joint["lowerLegR"].clone().sub(vecY);
						updateJoint(joint, "upperLegR", "lowerLegR", "lowerLegRDown", dst["lowerLegR"]); 
						updateJoint(joint, "lowerLegR", "lowerLegRDown", "lowerLegRDown", dst["footR"]); 
					}
					//adjJoint(0, -10, 0, dst["footR"]); //ダミー
				}
			}
		});
		let delta = clock.getDelta();
		renderer.render(scene, camera);
		stats.update();
		// cube.position.set(numxx,0,-55); 
	}
	
	//cube.position.set(parseInt(src["upperLegL"].position.x),1 , -55 );

	requestAnimationFrame(animate);
}

navigator.getUserMedia = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
bindPage();
},{"compute-cosine-similarity":2}],2:[function(require,module,exports){
'use strict';

// MODULES //

var dot = require( 'compute-dot' ),
	l2norm = require( 'compute-l2norm' ),
	isArray = require( 'validate.io-array' ),
	isFunction = require( 'validate.io-function' );


// FUNCTIONS //

/**
 * FUNCTION: partial( fn, j )
 *	Partially applied function from the right.
 *
 * @private
 * @param {Function} fn - input function
 * @param {Number} j - array index
 * @returns {Function} partially applied function
 */
function partial( fn, j ) {
	return function accessor( d, i ) {
		return fn( d, i, j );
	};
} // end FUNCTION partial()


// COSINE SIMILARITY //

/**
* FUNCTION: similarity( x, y[, accessor] )
*	Computes the cosine similarity between two arrays.
*
* @param {Number[]|Array} x - input array
* @param {Number[]|Array} y - input array
* @param {Function} [accessor] - accessor function for accessing array values
* @returns {Number|Null} cosine similarity or null
*/
function similarity( x, y, clbk ) {
	var a, b, c;
	if ( !isArray( x ) ) {
		throw new TypeError( 'cosine-similarity()::invalid input argument. First argument must be an array. Value: `' + x + '`.' );
	}
	if ( !isArray( y ) ) {
		throw new TypeError( 'cosine-similarity()::invalid input argument. Second argument must be an array. Value: `' + y + '`.' );
	}
	if ( arguments.length > 2 ) {
		if ( !isFunction( clbk ) ) {
			throw new TypeError( 'cosine-similarity()::invalid input argument. Accessor must be a function. Value: `' + clbk + '`.' );
		}
	}
	if ( x.length !== y.length ) {
		throw new Error( 'cosine-similarity()::invalid input argument. Input arrays must have the same length.' );
	}
	if ( !x.length ) {
		return null;
	}
	if ( clbk ) {
		a = dot( x, y, clbk );
		b = l2norm( x, partial( clbk, 0 ) );
		c = l2norm( y, partial( clbk, 1 ) );
	} else {
		a = dot( x, y );
		b = l2norm( x );
		c = l2norm( y );
	}
	return a / ( b*c );
} // end FUNCTION similarity()


// EXPORTS //

module.exports = similarity;

},{"compute-dot":3,"compute-l2norm":4,"validate.io-array":5,"validate.io-function":6}],3:[function(require,module,exports){
'use strict';

// MODULES //

var isArray = require( 'validate.io-array' ),
	isFunction = require( 'validate.io-function' );


// DOT PRODUCT //

/**
* FUNCTION: dot( x, y[, accessor] )
*	Computes the dot product between two arrays.
*
* @param {Array} x - input array
* @param {Array} y - input array
* @param {Function} [accessor] - accessor function for accessing array values
* @returns {Number|Null} dot product
*/
function dot( x, y, clbk ) {
	if ( !isArray( x ) ) {
		throw new TypeError( 'dot()::invalid input argument. First argument must be an array. Value: `' + x + '`.' );
	}
	if ( !isArray( y ) ) {
		throw new TypeError( 'dot()::invalid input argument. Second argument must be an array. Value: `' + y + '`.' );
	}
	if ( arguments.length > 2 ) {
		if ( !isFunction( clbk ) ) {
			throw new TypeError( 'dot()::invalid input argument. Accessor must be a function. Value: `' + clbk + '`.' );
		}
	}
	var len = x.length,
		sum = 0,
		i;

	if ( len !== y.length ) {
		throw new Error( 'dot()::invalid input argument. Arrays must be of equal length.' );
	}
	if ( !len ) {
		return null;
	}
	if ( clbk ) {
		for ( i = 0; i < len; i++ ) {
			sum += clbk( x[ i ], i, 0 ) * clbk( y[ i ], i, 1 );
		}
	} else {
		for ( i = 0; i < len; i++ ) {
			sum += x[ i ] * y[ i ];
		}
	}
	return sum;
} // end FUNCTION dot()


// EXPORTS //

module.exports = dot;

},{"validate.io-array":5,"validate.io-function":6}],4:[function(require,module,exports){
'use strict';

// MODULES //

var isArray = require( 'validate.io-array' ),
	isFunction = require( 'validate.io-function' );


// L2NORM //

/**
* FUNCTION: l2norm( arr[, accessor] )
*	Calculates the L2 norm (Euclidean norm) of an array.
*
* @param {Array} arr - input array
* @param {Function} [accessor] - accessor function for accessing array values
* @returns {Number|Null} L2 norm or null
*/
function l2norm( arr, clbk ) {
	if ( !isArray( arr ) ) {
		throw new TypeError( 'l2norm()::invalid input argument. Must provide an array.  Value: `' + arr + '`.' );
	}
	if ( arguments.length > 1 ) {
		if ( !isFunction( clbk ) ) {
			throw new TypeError( 'l2norm()::invalid input argument. Accessor must be a function. Value: `' + clbk + '`.' );
		}
	}
	var len = arr.length,
		t = 0,
		s = 1,
		r,
		val,
		abs,
		i;

	if ( !len ) {
		return null;
	}
	if ( clbk ) {
		for ( i = 0; i < len; i++ ) {
			val = clbk( arr[ i ], i );
			abs = ( val < 0 ) ? -val : val;
			if ( abs > 0 ) {
				if ( abs > t ) {
					r = t / val;
					s = 1 + s*r*r;
					t = abs;
				} else {
					r = val / t;
					s = s + r*r;
				}
			}
		}
	} else {
		for ( i = 0; i < len; i++ ) {
			val = arr[ i ];
			abs = ( val < 0 ) ? -val : val;
			if ( abs > 0 ) {
				if ( abs > t ) {
					r = t / val;
					s = 1 + s*r*r;
					t = abs;
				} else {
					r = val / t;
					s = s + r*r;
				}
			}
		}
	}
	return t * Math.sqrt( s );
} // end FUNCTION l2norm()


// EXPORTS //

module.exports = l2norm;

},{"validate.io-array":5,"validate.io-function":6}],5:[function(require,module,exports){
'use strict';

/**
* FUNCTION: isArray( value )
*	Validates if a value is an array.
*
* @param {*} value - value to be validated
* @returns {Boolean} boolean indicating whether value is an array
*/
function isArray( value ) {
	return Object.prototype.toString.call( value ) === '[object Array]';
} // end FUNCTION isArray()

// EXPORTS //

module.exports = Array.isArray || isArray;

},{}],6:[function(require,module,exports){
/**
*
*	VALIDATE: function
*
*
*	DESCRIPTION:
*		- Validates if a value is a function.
*
*
*	NOTES:
*		[1]
*
*
*	TODO:
*		[1]
*
*
*	LICENSE:
*		MIT
*
*	Copyright (c) 2014. Athan Reines.
*
*
*	AUTHOR:
*		Athan Reines. kgryte@gmail.com. 2014.
*
*/

'use strict';

/**
* FUNCTION: isFunction( value )
*	Validates if a value is a function.
*
* @param {*} value - value to be validated
* @returns {Boolean} boolean indicating whether value is a function
*/
function isFunction( value ) {
	return ( typeof value === 'function' );
} // end FUNCTION isFunction()


// EXPORTS //

module.exports = isFunction;

},{}]},{},[1]);
