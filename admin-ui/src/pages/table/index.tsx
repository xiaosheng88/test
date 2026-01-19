import React, { useContext, useEffect, useRef, useState } from 'react';
import type { GetRef, InputRef, TableProps } from 'antd';
import { create } from '@/api/table';
import {
    Button,
    Form,
    Input,
    Popconfirm,
    Table,
    Select,
    Switch,
    Space,
    Modal,
    message
} from 'antd';
import { PlusOutlined, DeleteOutlined, SaveOutlined } from "@ant-design/icons";

type FormInstance<T> = GetRef<typeof Form<T>>;

const EditableContext = React.createContext<FormInstance<any> | null>(null);

interface EditableRowProps {
    index: number;
}

const EditableRow: React.FC<React.PropsWithChildren<EditableRowProps>> = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
        <Form form={form} component={false}>
            <EditableContext.Provider value={form}>
                <tr {...props} />
            </EditableContext.Provider>
        </Form>
    );
};

interface EditableCellProps {
    title: React.ReactNode;
    editable: boolean;
    dataIndex: keyof DataType;
    record: DataType;
    handleSave: (record: DataType) => void;
    inputType?: 'text' | 'select' | 'switch';
    options?: { label: string; value: string }[];
}

const EditableCell: React.FC<React.PropsWithChildren<EditableCellProps>> = ({
                                                                                title,
                                                                                editable,
                                                                                children,
                                                                                dataIndex,
                                                                                record,
                                                                                handleSave,
                                                                                inputType = 'text',
                                                                                options = [],
                                                                                ...restProps
                                                                            }) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef<InputRef>(null);
    const form = useContext(EditableContext)!;

    useEffect(() => {
        if (editing) {
            inputRef.current?.focus();
        }
    }, [editing]);

    const toggleEdit = () => {
        if (dataIndex === 'isPrimaryKey') {
            // 主键开关直接切换，不需要编辑模式
            const newRecord = { ...record, [dataIndex]: !record[dataIndex] };
            handleSave(newRecord);
        } else {
            setEditing(!editing);
            form.setFieldsValue({ [dataIndex]: record[dataIndex] });
        }
    };

    const save = async () => {
        try {
            const values = await form.validateFields();
            setEditing(false);
            handleSave({ ...record, ...values });
        } catch (errInfo) {
            console.log('Save failed:', errInfo);
        }
    };

    let childNode = children;

    if (editable) {
        if (dataIndex === 'isPrimaryKey' && !editing) {
            // 主键开关样式
            childNode = (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Switch
                        checked={record.isPrimaryKey}
                        onChange={(checked) => {
                            handleSave({ ...record, isPrimaryKey: checked });
                        }}
                        checkedChildren="主键"
                        unCheckedChildren="普通"
                        size="small"
                    />
                </div>
            );
        } else if (editing) {
            // 编辑模式
            childNode = (
                <Form.Item
                    style={{ margin: 0 }}
                    name={dataIndex}
                    rules={[
                        {
                            required: dataIndex === 'columnName' || dataIndex === 'columnType',
                            message: `${title} 不能为空`
                        }
                    ]}
                >
                    {inputType === 'select' ? (
                        <Select
                            style={{ width: '100%' }}
                            options={options}
                            onBlur={save}
                        />
                    ) : inputType === 'switch' ? (
                        <Switch
                            checked={record.isPrimaryKey}
                            onChange={(checked) => {
                                form.setFieldsValue({ [dataIndex]: checked });
                                save();
                            }}
                        />
                    ) : (
                        <Input
                            ref={inputRef}
                            onPressEnter={save}
                            onBlur={save}
                        />
                    )}
                </Form.Item>
            );
        } else {
            // 查看模式（非主键列）
            childNode = (
                <div
                    className="editable-cell-value-wrap"
                    style={{
                        paddingInlineEnd: 24,
                        minHeight: 32,
                        cursor: 'pointer'
                    }}
                    onClick={toggleEdit}
                >
                    {children}
                </div>
            );
        }
    }

    return <td {...restProps}>{childNode}</td>;
};

interface DataType {
    key: React.Key;
    columnName: string;
    columnType: string;
    isPrimaryKey: boolean;
    comment: string;
}

// 后端接口数据类型
interface CreateRequest {
    tableName: string;
    columns: TableColumn[];
}

interface TableColumn {
    columnName: string;
    columnType: string;
    isPrimaryKey: boolean;
    comment: string;
}

type ColumnTypes = Exclude<TableProps<DataType>['columns'], undefined>;

const App: React.FC = () => {
    const [dataSource, setDataSource] = useState<DataType[]>([
        {
            key: '1',
            columnName: 'id',
            columnType: 'BIGINT',
            isPrimaryKey: true,
            comment: '主键ID',
        }
    ]);

    const [count, setCount] = useState(2);
    const [saveModalVisible, setSaveModalVisible] = useState(false);
    const [tableName, setTableName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdd = () => {
        const newData: DataType = {
            key: count.toString(),
            columnName: `field_${count}`,
            columnType: 'VARCHAR',
            isPrimaryKey: false,
            comment: '',
        };
        setDataSource([...dataSource, newData]);
        setCount(count + 1);
    };

    const handleDelete = (key: React.Key) => {
        const newData = dataSource.filter((item) => item.key !== key);
        setDataSource(newData);
    };

    const handleSave = (row: DataType) => {
        const newData = [...dataSource];
        const index = newData.findIndex((item) => row.key === item.key);
        const item = newData[index];
        newData.splice(index, 1, {
            ...item,
            ...row,
        });

        // 如果设置为主键，确保只有一个主键
        if (row.isPrimaryKey) {
            // 将其他行的主键设为 false
            newData.forEach((data, idx) => {
                if (idx !== index) {
                    data.isPrimaryKey = false;
                }
            });
        }

        setDataSource(newData);
    };

    // 打开保存弹框
    const showSaveModal = () => {
        // 简单验证是否有数据
        if (dataSource.length === 0) {
            message.error('请先添加字段');
            return;
        }

        // 验证是否有主键
        const hasPrimaryKey = dataSource.some(item => item.isPrimaryKey);
        if (!hasPrimaryKey) {
            message.error('请设置一个主键字段');
            return;
        }

        setTableName('');
        setSaveModalVisible(true);
    };

    // 保存数据
    const handleSaveConfirm = async () => {
        if (!tableName || tableName.trim() === '') {
            message.error('请输入表名');
            return;
        }

        // 构建请求数据
        const requestData: CreateRequest = {
            tableName: tableName.trim(),
            columns: dataSource.map(item => ({
                columnName: item.columnName.trim(),
                columnType: item.columnType,
                isPrimaryKey: item.isPrimaryKey,
                comment: item.comment || ''
            }))
        };

        console.log('保存数据:', JSON.stringify(requestData, null, 2));

        setLoading(true);
        try {
            // 调用后端接口
            // const response = await fetch('/api/table/create', {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify(requestData),
            // });
            const response = await create(requestData);

            if (response.success) {
                message.success('保存成功！');
                setSaveModalVisible(false);
                // 可以清空数据
                setDataSource([]);
                setCount(1);
            } else {
                message.error(`保存失败: ${response.errMessage || '未知错误'}`);
            }
        } catch (error) {
            console.error('保存失败:', error);
            message.error('保存失败，请检查网络连接');
        } finally {
            setLoading(false);
        }
    };

    // 数据类型选项
    const dataTypeOptions = [
        { label: 'VARCHAR', value: 'VARCHAR' },
        { label: 'CHAR', value: 'CHAR' },
        { label: 'TEXT', value: 'TEXT' },
        { label: 'INT', value: 'INT' },
        { label: 'BIGINT', value: 'BIGINT' },
        { label: 'TINYINT', value: 'TINYINT' },
        { label: 'DECIMAL', value: 'DECIMAL' },
        { label: 'DATETIME', value: 'DATETIME' },
        { label: 'TIMESTAMP', value: 'TIMESTAMP' },
        { label: 'DATE', value: 'DATE' },
        { label: 'BOOLEAN', value: 'BOOLEAN' },
        { label: 'JSON', value: 'JSON' },
        { label: 'BLOB', value: 'BLOB' },
    ];

    const defaultColumns: (ColumnTypes[number] & {
        editable?: boolean;
        dataIndex: string;
        inputType?: 'text' | 'select' | 'switch';
        options?: { label: string; value: string }[];
        align?: 'left' | 'center' | 'right';
    })[] = [
        {
            title: '字段名',
            dataIndex: 'columnName',
            width: '25%',
            editable: true,
            inputType: 'text',
            align: 'left',
        },
        {
            title: '数据类型',
            dataIndex: 'columnType',
            width: '25%',
            editable: true,
            inputType: 'select',
            options: dataTypeOptions,
            align: 'left',
        },
        {
            title: '主键',
            dataIndex: 'isPrimaryKey',
            width: '15%',
            editable: true,
            inputType: 'switch',
            align: 'center',
            render: (value: boolean, record: DataType, index: number) => (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Switch
                        checked={value}
                        onChange={(checked) => {
                            const newData = [...dataSource];
                            if (checked) {
                                // 设置为true时，将其他所有行的主键设为false
                                newData.forEach((item, idx) => {
                                    item.isPrimaryKey = idx === index;
                                });
                            } else {
                                // 设置为false时，只修改当前行
                                newData[index].isPrimaryKey = false;
                            }
                            setDataSource(newData);
                        }}
                        checkedChildren="主键"
                        unCheckedChildren="普通"
                        size="small"
                        style={{
                            backgroundColor: value ? '#1890ff' : undefined,
                        }}
                    />
                </div>
            ),
        },
        {
            title: '注释',
            dataIndex: 'comment',
            width: '25%',
            editable: true,
            inputType: 'text',
            align: 'left',
        },
        {
            title: '操作',
            dataIndex: 'operation',
            width: '10%',
            align: 'center',
            render: (_, record) => (
                <Space size="small">
                    <Popconfirm
                        title="确定要删除这个字段吗?"
                        onConfirm={() => handleDelete(record.key)}
                        okText="确定"
                        cancelText="取消"
                        placement="leftTop"
                    >
                        <Button
                            type="text"
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            style={{ fontSize: 12 }}
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const components = {
        body: {
            row: EditableRow,
            cell: EditableCell,
        },
    };

    const columns = defaultColumns.map((col) => {
        if (!col.editable || col.dataIndex === 'isPrimaryKey') {
            // 主键列使用自定义render，不需要editable-cell
            return col;
        }
        return {
            ...col,
            onCell: (record: DataType) => ({
                record,
                editable: col.editable,
                dataIndex: col.dataIndex,
                title: col.title,
                inputType: col.inputType,
                options: col.options,
                handleSave,
            }),
        };
    });

    return (
        <div style={{ padding: 24, backgroundColor: '#fff' }}>
            <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
                <Button
                    onClick={handleAdd}
                    type="primary"
                    icon={<PlusOutlined />}
                >
                    新增字段
                </Button>
                <Button
                    onClick={showSaveModal}
                    type="primary"
                    icon={<SaveOutlined />}
                >
                    保存表结构
                </Button>
            </div>

            <Table<DataType>
                components={components}
                rowClassName={() => 'editable-row'}
                bordered
                dataSource={dataSource}
                columns={columns as ColumnTypes}
                pagination={false}
                size="middle"
                rowKey="key"
                scroll={{ x: 800 }}
            />

            {/* 保存弹框 */}
            <Modal
                title="保存表结构"
                open={saveModalVisible}
                onOk={handleSaveConfirm}
                onCancel={() => setSaveModalVisible(false)}
                confirmLoading={loading}
                okText="保存"
                cancelText="取消"
            >
                <div style={{ padding: '20px 0' }}>
                    <Input
                        placeholder="请输入表名"
                        value={tableName}
                        onChange={(e) => setTableName(e.target.value)}
                        onPressEnter={handleSaveConfirm}
                    />
                    <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>
                        表名示例: user_info, order_detail, t_product
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default App;