<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!doctype html>
<html lang="ko">
<head>
    <meta charset="UTF-8"/>
    <title>2D / 3D Map</title>

    <c:choose>
        <c:when test="${cdnMode}">
            <link rel="stylesheet" href="https://openlayers.org/en/v6.15.1/css/ol.css"/>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/cesium@1.95/Build/Cesium/Widgets/widgets.css"/>
        </c:when>
        <c:otherwise>
            <link rel="stylesheet" href="/lib/ol/ol.css"/>
            <link rel="stylesheet" href="/lib/cesium/Widgets/widgets.css"/>
        </c:otherwise>
    </c:choose>
    <link rel="stylesheet" href="/css/map.css"/>
</head>
<body>
<div id="toolbar">
    <label>베이스맵
        <select id="basemap-select"></select>
    </label>
    <button id="toggle-3d" type="button">3D</button>
    <span id="status">2D</span>

    <span id="cam-controls">
        <span class="label">기울임</span>
        <button type="button" data-cam="tilt-up"    title="시점을 위로 (수평에 가깝게)">▲</button>
        <button type="button" data-cam="tilt-down"  title="시점을 아래로 (수직 내려다보기)">▼</button>
        <span class="label">회전</span>
        <button type="button" data-cam="rot-left"   title="왼쪽 회전">↺</button>
        <button type="button" data-cam="rot-right"  title="오른쪽 회전">↻</button>
        <button type="button" data-cam="reset-view" title="시점 초기화">⟳</button>
    </span>
    <span id="cam-hint">마우스: 가운데 드래그=기울이기, 오른쪽 드래그=줌, Ctrl+왼쪽=회전</span>
</div>

<div id="map"></div>

<div id="info-panel" hidden>
    <button id="info-close" type="button" title="닫기">×</button>
    <h3 id="info-title"></h3>
    <table id="info-table"></table>
    <p id="info-desc"></p>
</div>

<c:choose>
    <c:when test="${cdnMode}">
        <script>window.CESIUM_BASE_URL = 'https://cdn.jsdelivr.net/npm/cesium@1.95/Build/Cesium/';</script>
        <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
        <script src="https://openlayers.org/en/v6.15.1/build/ol.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/cesium@1.95/Build/Cesium/Cesium.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/ol-cesium@1.37.0/dist/olcesium.min.js"></script>
    </c:when>
    <c:otherwise>
        <script>window.CESIUM_BASE_URL = '/lib/cesium/';</script>
        <script src="/lib/jquery/jquery.min.js"></script>
        <script src="/lib/ol/ol.js"></script>
        <script src="/lib/cesium/Cesium.js"></script>
        <script src="/lib/olcs/olcs.js"></script>
    </c:otherwise>
</c:choose>
<script src="/js/map.js"></script>
</body>
</html>
