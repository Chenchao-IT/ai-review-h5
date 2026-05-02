package com.yourname.h5platform.typehandler;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.sql.CallableStatement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Map;
import org.apache.ibatis.type.BaseTypeHandler;
import org.apache.ibatis.type.JdbcType;
import org.apache.ibatis.type.MappedJdbcTypes;
import org.apache.ibatis.type.MappedTypes;

@MappedTypes({Object.class, Map.class})
@MappedJdbcTypes(value = JdbcType.VARCHAR, includeNullJdbcType = true)
public class JsonTypeHandler extends BaseTypeHandler<Object> {
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final TypeReference<Object> OBJECT_TYPE = new TypeReference<>() {};

    @Override
    public void setNonNullParameter(
            PreparedStatement preparedStatement,
            int index,
            Object parameter,
            JdbcType jdbcType) throws SQLException {
        try {
            preparedStatement.setString(index, OBJECT_MAPPER.writeValueAsString(parameter));
        } catch (JsonProcessingException exception) {
            throw new SQLException("Failed to serialize JSON field", exception);
        }
    }

    @Override
    public Object getNullableResult(ResultSet resultSet, String columnName) throws SQLException {
        return parseJson(resultSet.getString(columnName));
    }

    @Override
    public Object getNullableResult(ResultSet resultSet, int columnIndex) throws SQLException {
        return parseJson(resultSet.getString(columnIndex));
    }

    @Override
    public Object getNullableResult(CallableStatement callableStatement, int columnIndex) throws SQLException {
        return parseJson(callableStatement.getString(columnIndex));
    }

    private Object parseJson(String value) throws SQLException {
        if (value == null || value.isBlank()) {
            return null;
        }

        try {
            return OBJECT_MAPPER.readValue(value, OBJECT_TYPE);
        } catch (IOException exception) {
            throw new SQLException("Failed to parse JSON field", exception);
        }
    }
}
