/* global ol, Cesium, olcs, $ */
(function () {
    'use strict';

    // --- Cesium 오프라인 설정 -------------------------------------------------
    // Ion(Cesium 클라우드) 기본 imagery/terrain/지오코더 호출을 모두 차단한다.
    Cesium.Ion.defaultAccessToken = '';
    if (Cesium.Ion.defaultServer) {
        // 잘못된 서버를 가리켜 Ion 비콘이 실패해도 무해하도록.
        Cesium.Ion.defaultServer = new Cesium.Resource({ url: 'about:blank' });
    }

    // --- OpenLayers 맵 -------------------------------------------------------
    const olMap = new ol.Map({
        target: 'map',
        layers: [],            // 베이스맵은 선택값에 따라 동적으로 교체
        view: new ol.View({
            // 한국 기본 뷰. EPSG:3857 (web mercator)
            center: ol.proj.fromLonLat([127.5, 36.5]),
            zoom: 7,
            minZoom: 0,
            maxZoom: 21
        }),
        controls: ol.control.defaults()
    });

    let currentBaseLayer = null;
    function setBasemap(source) {
        const xyzOpts = {
            url: source.url,
            minZoom: source.minZoom,
            maxZoom: source.maxZoom,
            crossOrigin: 'anonymous',     // ol-cesium 가 캔버스로 옮길 때 필요
            tilePixelRatio: 1,
            wrapX: true
        };
        if (source.attributions) {
            xyzOpts.attributions = source.attributions;
        }
        const layer = new ol.layer.Tile({ source: new ol.source.XYZ(xyzOpts) });
        if (currentBaseLayer) {
            olMap.removeLayer(currentBaseLayer);
        }
        olMap.getLayers().insertAt(0, layer);
        currentBaseLayer = layer;
    }

    // --- ol-cesium 3D 토글 ---------------------------------------------------
    const ol3d = new olcs.OLCesium({ map: olMap });
    const scene = ol3d.getCesiumScene();

    // 오프라인 모드: 지형은 평탄(EllipsoidTerrainProvider 가 기본). 별·대기·태양 비활성.
    scene.globe.enableLighting = false;
    scene.skyBox = undefined;
    scene.skyAtmosphere = undefined;
    scene.sun = undefined;
    scene.moon = undefined;
    scene.backgroundColor = Cesium.Color.fromCssColorString('#0b1020');
    // 기본 imagery 는 ol-cesium 이 OL 베이스맵을 그대로 가져다 쓴다.

    // --- 3D 테스트 데이터 ----------------------------------------------------
    // 평탄 지형(EllipsoidTerrainProvider) 위에 주요 도시 POI, 3D 박스 빌딩,
    // 도시 간 비행 경로를 그려서 3D 토글 동작을 시각적으로 확인할 수 있게 한다.
    (function addTestEntities() {
        const cities = [
            { name: '서울', lon: 126.9780, lat: 37.5665, height: 555,
              building: '롯데월드타워',     floors: 123, builtYear: 2017, type: '복합 (사무·호텔·전망)',
              desc: '서울 송파구 잠실. 한국에서 가장 높은 빌딩.' },
            { name: '부산', lon: 129.0756, lat: 35.1796, height: 411,
              building: '엘시티 랜드마크타워', floors: 101, builtYear: 2019, type: '주거·호텔',
              desc: '부산 해운대 해변에 면한 초고층 주상복합.' },
            { name: '대구', lon: 128.6014, lat: 35.8714, height: 200,
              building: '대구 샘플 타워',   floors: 50,  builtYear: 2020, type: '오피스 (가상)',
              desc: '데모용 가상 빌딩 데이터.' },
            { name: '인천', lon: 126.7052, lat: 37.4563, height: 305,
              building: '동북아무역타워',   floors: 68,  builtYear: 2014, type: '오피스',
              desc: '인천 송도국제도시 랜드마크.' },
            { name: '광주', lon: 126.8526, lat: 35.1595, height: 180,
              building: '광주 샘플 타워',   floors: 45,  builtYear: 2021, type: '오피스 (가상)',
              desc: '데모용 가상 빌딩 데이터.' },
            { name: '대전', lon: 127.3845, lat: 36.3504, height: 220,
              building: '대전 샘플 타워',   floors: 55,  builtYear: 2019, type: '오피스 (가상)',
              desc: '데모용 가상 빌딩 데이터.' },
            { name: '제주', lon: 126.5312, lat: 33.4996, height: 150,
              building: '제주 샘플 타워',   floors: 38,  builtYear: 2018, type: '호텔 (가상)',
              desc: '데모용 가상 빌딩 데이터.' }
        ];

        const ds = new Cesium.CustomDataSource('test-data');
        scene.globe.show = true;

        cities.forEach(function (c) {
            // 도시 위치 라벨 + 점
            ds.entities.add({
                name: c.name,
                position: Cesium.Cartesian3.fromDegrees(c.lon, c.lat, c.height + 50),
                point: {
                    pixelSize: 10,
                    color: Cesium.Color.YELLOW,
                    outlineColor: Cesium.Color.BLACK,
                    outlineWidth: 2,
                    heightReference: Cesium.HeightReference.NONE
                },
                label: {
                    text: c.name,
                    font: '14px sans-serif',
                    fillColor: Cesium.Color.WHITE,
                    outlineColor: Cesium.Color.BLACK,
                    outlineWidth: 3,
                    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                    pixelOffset: new Cesium.Cartesian2(0, -16),
                    disableDepthTestDistance: Number.POSITIVE_INFINITY
                }
            });

            // 도시별 가상 빌딩 (3D 박스) — 클릭 시 정보 패널에 노출됨
            ds.entities.add({
                name: c.building,
                position: Cesium.Cartesian3.fromDegrees(c.lon, c.lat, c.height / 2),
                box: {
                    dimensions: new Cesium.Cartesian3(400.0, 400.0, c.height),
                    material: Cesium.Color.fromCssColorString('#4ea1ff').withAlpha(0.7),
                    outline: true,
                    outlineColor: Cesium.Color.WHITE
                },
                properties: {
                    kind: '빌딩',
                    city: c.name,
                    height: c.height + ' m',
                    floors: c.floors + ' 층',
                    type: c.type,
                    builtYear: c.builtYear + ' 년',
                    description: c.desc,
                    location: c.lat.toFixed(4) + '°N, ' + c.lon.toFixed(4) + '°E'
                }
            });
        });

        // 서울 → 부산 → 제주 비행 경로 (고도 8000m)
        const route = [
            [126.9780, 37.5665],
            [129.0756, 35.1796],
            [126.5312, 33.4996]
        ];
        const flat = [];
        route.forEach(function (p) { flat.push(p[0], p[1], 8000); });
        ds.entities.add({
            name: '비행 경로',
            polyline: {
                positions: Cesium.Cartesian3.fromDegreesArrayHeights(flat),
                width: 4,
                material: new Cesium.PolylineGlowMaterialProperty({
                    glowPower: 0.25,
                    color: Cesium.Color.CYAN
                })
            }
        });

        // 한반도 중앙 영역 강조 폴리곤 (반투명, 살짝 띄움)
        ds.entities.add({
            name: '관심 영역',
            polygon: {
                hierarchy: Cesium.Cartesian3.fromDegreesArray([
                    127.0, 35.5,
                    128.5, 35.5,
                    128.5, 37.0,
                    127.0, 37.0
                ]),
                height: 100,
                extrudedHeight: 2000,
                material: Cesium.Color.fromCssColorString('#ff7043').withAlpha(0.35),
                outline: true,
                outlineColor: Cesium.Color.ORANGE
            }
        });

        ol3d.getDataSources().add(ds);
    })();

    // --- 3D 클릭 → 정보 패널 -------------------------------------------------
    // 라벨 키 → 표시 라벨. 순서대로 렌더링한다.
    const INFO_LABELS = [
        ['city',       '도시'],
        ['type',       '용도'],
        ['height',     '높이'],
        ['floors',     '층수'],
        ['builtYear',  '준공'],
        ['location',   '좌표']
    ];

    function entityPropValue(entity, key) {
        if (!entity || !entity.properties) return undefined;
        const p = entity.properties[key];
        if (p === undefined || p === null) return undefined;
        // Cesium Property 객체일 수도, 일반 값일 수도 있다.
        return (typeof p.getValue === 'function')
            ? p.getValue(Cesium.JulianDate.now())
            : p;
    }

    function showInfoForEntity(entity) {
        if (!entity) return;
        $('#info-title').text(entity.name || '(이름 없음)');
        const $tbl = $('#info-table').empty();
        INFO_LABELS.forEach(function (pair) {
            const v = entityPropValue(entity, pair[0]);
            if (v === undefined) return;
            $tbl.append($('<tr>')
                .append($('<td>').text(pair[1]))
                .append($('<td>').text(String(v))));
        });
        const desc = entityPropValue(entity, 'description');
        $('#info-desc').text(desc || '');
        $('#info-panel').prop('hidden', false);
    }

    // --- 선택 하이라이트 -----------------------------------------------------
    // 원래 스타일을 entity 에 보존했다가 선택 해제 시 복원한다.
    const ORIG_KEY = '_origStyle';
    let selectedEntity = null;

    function applyHighlight(entity) {
        if (!entity || entity[ORIG_KEY]) return;
        const orig = {};
        if (entity.box) {
            orig.box = {
                material:     entity.box.material,
                outlineColor: entity.box.outlineColor,
                outlineWidth: entity.box.outlineWidth
            };
            entity.box.material     = Cesium.Color.ORANGE.withAlpha(0.85);
            entity.box.outlineColor = Cesium.Color.YELLOW;
            entity.box.outlineWidth = 3;
        }
        if (entity.polyline) {
            orig.polyline = { material: entity.polyline.material, width: entity.polyline.width };
            entity.polyline.material = new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.4, color: Cesium.Color.YELLOW
            });
            entity.polyline.width = 6;
        }
        if (entity.polygon) {
            orig.polygon = {
                material:     entity.polygon.material,
                outlineColor: entity.polygon.outlineColor
            };
            entity.polygon.material     = Cesium.Color.YELLOW.withAlpha(0.5);
            entity.polygon.outlineColor = Cesium.Color.YELLOW;
        }
        if (entity.point) {
            orig.point = { color: entity.point.color, pixelSize: entity.point.pixelSize };
            entity.point.color     = Cesium.Color.YELLOW;
            entity.point.pixelSize = 16;
        }
        entity[ORIG_KEY] = orig;
    }

    function clearHighlight(entity) {
        const orig = entity && entity[ORIG_KEY];
        if (!orig) return;
        if (orig.box && entity.box) {
            entity.box.material     = orig.box.material;
            entity.box.outlineColor = orig.box.outlineColor;
            entity.box.outlineWidth = orig.box.outlineWidth;
        }
        if (orig.polyline && entity.polyline) {
            entity.polyline.material = orig.polyline.material;
            entity.polyline.width    = orig.polyline.width;
        }
        if (orig.polygon && entity.polygon) {
            entity.polygon.material     = orig.polygon.material;
            entity.polygon.outlineColor = orig.polygon.outlineColor;
        }
        if (orig.point && entity.point) {
            entity.point.color     = orig.point.color;
            entity.point.pixelSize = orig.point.pixelSize;
        }
        delete entity[ORIG_KEY];
    }

    function setSelected(entity) {
        if (selectedEntity === entity) return;
        if (selectedEntity) clearHighlight(selectedEntity);
        selectedEntity = entity || null;
        if (selectedEntity) applyHighlight(selectedEntity);
    }

    function hideInfo() {
        $('#info-panel').prop('hidden', true);
        setSelected(null);
    }

    $('#info-close').on('click', hideInfo);

    // --- 클릭 / 호버 입력 ----------------------------------------------------
    function pickedEntity(screenPos) {
        const picked = scene.pick(screenPos);
        return (Cesium.defined(picked) && picked.id && picked.id instanceof Cesium.Entity)
            ? picked.id : null;
    }

    const inputHandler = new Cesium.ScreenSpaceEventHandler(scene.canvas);

    inputHandler.setInputAction(function (movement) {
        const ent = pickedEntity(movement.position);
        if (ent) {
            setSelected(ent);
            showInfoForEntity(ent);
        } else {
            hideInfo();
        }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 호버 시 entity 위에서는 커서를 pointer 로 바꾸고, 그 외에는 기본으로 복귀.
    // mousemove 마다 pick 이 도므로 잦은 호출이지만, 본 데모 규모(엔티티 ~10개)에선 충분.
    let lastCursor = '';
    inputHandler.setInputAction(function (movement) {
        const ent = pickedEntity(movement.endPosition);
        const want = ent ? 'pointer' : '';
        if (want !== lastCursor) {
            scene.canvas.style.cursor = want;
            lastCursor = want;
        }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // --- 카메라 제어 (3D) ----------------------------------------------------
    // 화면 중심에 가장 가까운 지점을 기준으로 회전/기울임을 적용한다.
    // pickEllipsoid 는 globe(타원체) 위의 한 점을 잡고, 카메라가 그 점에서
    // 일정 거리 떨어져 같은 점을 바라보도록 lookAt 으로 다시 설정한다.
    function screenCenterTarget() {
        const canvas = scene.canvas;
        const center = new Cesium.Cartesian2(canvas.clientWidth / 2, canvas.clientHeight / 2);
        const cart = scene.camera.pickEllipsoid(center, scene.globe.ellipsoid);
        return cart || null;
    }

    function rotateAroundCenter(headingDeltaDeg, pitchDeltaDeg) {
        const target = screenCenterTarget();
        if (!target) return;
        const cam = scene.camera;
        const distance = Cesium.Cartesian3.distance(cam.positionWC, target);
        const newHeading = cam.heading + Cesium.Math.toRadians(headingDeltaDeg);
        // pitch 는 -PI/2(완전 수직) ~ -0.05(거의 수평) 로 제한
        const pitchMin = -Math.PI / 2 + 0.01;
        const pitchMax = -0.05;
        const newPitch = Math.min(pitchMax, Math.max(pitchMin,
            cam.pitch + Cesium.Math.toRadians(pitchDeltaDeg)));
        cam.lookAt(target, new Cesium.HeadingPitchRange(newHeading, newPitch, distance));
        cam.lookAtTransform(Cesium.Matrix4.IDENTITY);
    }

    function flyToKoreaTilted() {
        scene.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(127.5, 34.8, 900000),
            orientation: {
                heading: 0,
                pitch: Cesium.Math.toRadians(-55),
                roll: 0
            },
            duration: 1.2
        });
    }

    $('#toggle-3d').on('click', function () {
        const enabled = !ol3d.getEnabled();
        ol3d.setEnabled(enabled);
        $('#status').text(enabled ? '3D' : '2D');
        $(this).text(enabled ? '2D' : '3D');
        $('#cam-controls').toggleClass('is-3d', enabled);
        $('#cam-hint').toggleClass('is-3d', enabled);
        if (enabled) {
            // 3D 진입 시 한반도 전체가 보이도록 살짝 기울인 시점으로
            flyToKoreaTilted();
        } else {
            hideInfo();
        }
    });

    $('#cam-controls').on('click', 'button', function () {
        const action = $(this).data('cam');
        switch (action) {
            case 'tilt-up':    rotateAroundCenter(0,   10); break;  // 더 수평
            case 'tilt-down':  rotateAroundCenter(0,  -10); break;  // 더 수직(아래)
            case 'rot-left':   rotateAroundCenter(-15,  0); break;
            case 'rot-right':  rotateAroundCenter( 15,  0); break;
            case 'reset-view': flyToKoreaTilted();           break;
        }
    });

    // --- 베이스맵 셀렉터 -----------------------------------------------------
    $.getJSON('/api/basemaps', function (data) {
        const $sel = $('#basemap-select');
        if (!data.sources || data.sources.length === 0) {
            $sel.append($('<option>').text('(설정된 베이스맵 없음)'));
            return;
        }
        data.sources.forEach(function (s) {
            $sel.append($('<option>').val(s.id).text(s.label).data('source', s));
        });
        $sel.on('change', function () {
            const s = $(this).find('option:selected').data('source');
            setBasemap(s);
        }).trigger('change');
    });
})();
